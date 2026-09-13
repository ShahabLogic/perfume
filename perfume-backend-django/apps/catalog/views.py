from django.db.models import F
from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from .models import Brand, Category, Perfume, StockMovement, Review
from .serializers import (
    BrandSerializer, CategorySerializer, PerfumeListSerializer,
    PerfumeDetailSerializer, PerfumeAdminSerializer, StockMovementSerializer,
    ReviewSerializer,
)


class IsStaffOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_staff


class BrandViewSet(viewsets.ModelViewSet):
    queryset = Brand.objects.all()
    serializer_class = BrandSerializer
    permission_classes = (IsStaffOrReadOnly,)
    lookup_field = 'slug'


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = (IsStaffOrReadOnly,)
    lookup_field = 'slug'


class PerfumeViewSet(viewsets.ModelViewSet):
    """
    Public catalog browsing + staff CRUD, including stock management.
    Supports filtering: ?brand=<slug>&category=<slug>&gender=women&concentration=edp
    &min_price=&max_price=&in_stock=true&search=chanel
    """
    queryset = Perfume.objects.select_related('brand', 'category').prefetch_related('images', 'reviews')
    permission_classes = (IsStaffOrReadOnly,)
    lookup_field = 'slug'
    filter_backends = (DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter)
    filterset_fields = {
        'brand__slug': ['exact'],
        'category__slug': ['exact'],
        'gender': ['exact'],
        'concentration': ['exact'],
        'price': ['gte', 'lte'],
        'is_active': ['exact'],
    }
    search_fields = ('name', 'brand__name', 'description', 'top_notes', 'heart_notes', 'base_notes')
    ordering_fields = ('price', 'created_at', 'name')

    def get_queryset(self):
        qs = super().get_queryset()
        if not (self.request.user and self.request.user.is_staff):
            qs = qs.filter(is_active=True)
        in_stock = self.request.query_params.get('in_stock')
        if in_stock == 'true':
            qs = qs.filter(stock_quantity__gt=0)
        return qs

    def get_serializer_class(self):
        if self.action == 'list':
            return PerfumeListSerializer
        if self.action in ('create', 'update', 'partial_update') and self.request.user.is_staff:
            return PerfumeAdminSerializer
        return PerfumeDetailSerializer

    @action(detail=False, methods=['get'])
    def featured(self, request):
        qs = self.get_queryset().filter(is_featured=True)[:8]
        serializer = PerfumeListSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAdminUser])
    def low_stock(self, request):
        qs = self.get_queryset().filter(stock_quantity__lte=F('low_stock_threshold'))
        return Response(PerfumeListSerializer(qs, many=True, context={'request': request}).data)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def adjust_stock(self, request, slug=None):
        """Body: {"movement_type": "restock", "quantity": 20, "note": "New shipment"}"""
        perfume = self.get_object()
        serializer = StockMovementSerializer(data={**request.data, 'perfume': perfume.id})
        serializer.is_valid(raise_exception=True)
        serializer.save(created_by=request.user)
        perfume.refresh_from_db()
        return Response(PerfumeDetailSerializer(perfume, context={'request': request}).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def review(self, request, slug=None):
        perfume = self.get_object()
        serializer = ReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user, perfume=perfume)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class StockMovementViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = StockMovement.objects.select_related('perfume', 'created_by')
    serializer_class = StockMovementSerializer
    permission_classes = (permissions.IsAdminUser,)
    filter_backends = (DjangoFilterBackend,)
    filterset_fields = ('perfume', 'movement_type')

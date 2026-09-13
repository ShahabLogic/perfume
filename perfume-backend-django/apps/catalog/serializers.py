from rest_framework import serializers
from .models import Brand, Category, Perfume, ProductImage, StockMovement, Review


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ('id', 'name', 'slug', 'logo')


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'description')


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ('id', 'image', 'alt_text', 'is_primary', 'sort_order')


class ReviewSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = Review
        fields = ('id', 'user', 'rating', 'comment', 'created_at')
        read_only_fields = ('user',)


class PerfumeListSerializer(serializers.ModelSerializer):
    brand = BrandSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    primary_image = serializers.SerializerMethodField()
    in_stock = serializers.BooleanField(read_only=True)
    discount_percent = serializers.IntegerField(read_only=True)

    class Meta:
        model = Perfume
        fields = (
            'id', 'name', 'slug', 'brand', 'category', 'concentration', 'gender',
            'volume_ml', 'price', 'compare_at_price', 'discount_percent',
            'stock_quantity', 'in_stock', 'is_featured', 'primary_image',
        )

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        if img:
            request = self.context.get('request')
            url = img.image.url
            return request.build_absolute_uri(url) if request else url
        return None


class PerfumeDetailSerializer(serializers.ModelSerializer):
    brand = BrandSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    reviews = ReviewSerializer(many=True, read_only=True)
    in_stock = serializers.BooleanField(read_only=True)
    is_low_stock = serializers.BooleanField(read_only=True)
    discount_percent = serializers.IntegerField(read_only=True)
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = Perfume
        fields = (
            'id', 'name', 'slug', 'brand', 'category', 'description',
            'top_notes', 'heart_notes', 'base_notes', 'concentration', 'gender',
            'volume_ml', 'price', 'compare_at_price', 'discount_percent', 'sku',
            'stock_quantity', 'in_stock', 'is_low_stock', 'images', 'reviews',
            'average_rating', 'created_at',
        )

    def get_average_rating(self, obj):
        reviews = obj.reviews.all()
        if not reviews:
            return None
        return round(sum(r.rating for r in reviews) / len(reviews), 1)


class PerfumeAdminSerializer(serializers.ModelSerializer):
    """Fuller serializer for staff to create/update products including stock."""

    class Meta:
        model = Perfume
        fields = '__all__'


class StockMovementSerializer(serializers.ModelSerializer):
    perfume_name = serializers.CharField(source='perfume.name', read_only=True)

    class Meta:
        model = StockMovement
        fields = ('id', 'perfume', 'perfume_name', 'movement_type', 'quantity', 'note', 'created_at', 'created_by')
        read_only_fields = ('created_by', 'created_at')

from rest_framework import serializers
from django.db import transaction
from apps.catalog.models import Perfume, StockMovement
from apps.catalog.serializers import PerfumeListSerializer
from .models import Cart, CartItem, Order, OrderItem


class CartItemSerializer(serializers.ModelSerializer):
    perfume_detail = PerfumeListSerializer(source='perfume', read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ('id', 'perfume', 'perfume_detail', 'quantity', 'subtotal')

    def validate(self, attrs):
        perfume = attrs.get('perfume') or getattr(self.instance, 'perfume', None)
        quantity = attrs.get('quantity', getattr(self.instance, 'quantity', 1))
        if perfume and quantity > perfume.stock_quantity:
            raise serializers.ValidationError(
                f"Only {perfume.stock_quantity} unit(s) of '{perfume.name}' left in stock."
            )
        return attrs


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    item_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Cart
        fields = ('id', 'items', 'total', 'item_count', 'updated_at')


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ('id', 'perfume', 'perfume_name', 'unit_price', 'quantity', 'subtotal')


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = (
            'id', 'order_number', 'status', 'shipping_full_name', 'shipping_line1',
            'shipping_line2', 'shipping_city', 'shipping_state', 'shipping_postal_code',
            'shipping_country', 'shipping_phone', 'subtotal', 'shipping_fee', 'tax',
            'total', 'tracking_number', 'notes', 'items', 'created_at',
        )
        read_only_fields = ('order_number', 'status', 'subtotal', 'total', 'tracking_number')


class CheckoutSerializer(serializers.Serializer):
    """Validates shipping details and turns the user's cart into an Order."""
    shipping_full_name = serializers.CharField(max_length=150)
    shipping_line1 = serializers.CharField(max_length=255)
    shipping_line2 = serializers.CharField(max_length=255, required=False, allow_blank=True)
    shipping_city = serializers.CharField(max_length=100)
    shipping_state = serializers.CharField(max_length=100, required=False, allow_blank=True)
    shipping_postal_code = serializers.CharField(max_length=20)
    shipping_country = serializers.CharField(max_length=100)
    shipping_phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    shipping_fee = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, default=0)
    notes = serializers.CharField(required=False, allow_blank=True)

    def create(self, validated_data):
        user = self.context['request'].user
        cart = Cart.objects.filter(user=user).first()
        if not cart or not cart.items.exists():
            raise serializers.ValidationError('Your cart is empty.')

        with transaction.atomic():
            subtotal = cart.total
            shipping_fee = validated_data.get('shipping_fee', 0)
            total = subtotal + shipping_fee

            order = Order.objects.create(
                user=user,
                subtotal=subtotal,
                shipping_fee=shipping_fee,
                tax=0,
                total=total,
                **{k: v for k, v in validated_data.items() if k != 'shipping_fee'},
            )

            for item in cart.items.select_related('perfume'):
                perfume = item.perfume
                if item.quantity > perfume.stock_quantity:
                    raise serializers.ValidationError(
                        f"'{perfume.name}' only has {perfume.stock_quantity} unit(s) left."
                    )
                OrderItem.objects.create(
                    order=order,
                    perfume=perfume,
                    perfume_name=perfume.name,
                    unit_price=perfume.price,
                    quantity=item.quantity,
                )
                # Reserve stock immediately (deducted; released on cancel if needed)
                StockMovement.objects.create(
                    perfume=perfume,
                    movement_type='sale',
                    quantity=-item.quantity,
                    note=f'Order {order.order_number}',
                )

            cart.items.all().delete()
            return order

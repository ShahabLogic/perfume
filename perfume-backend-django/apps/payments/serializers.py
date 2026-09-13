from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = (
            'id', 'order', 'provider', 'status', 'amount', 'currency',
            'stripe_checkout_session_id', 'created_at',
        )
        read_only_fields = fields

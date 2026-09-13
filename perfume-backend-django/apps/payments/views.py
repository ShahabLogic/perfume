import stripe
from django.conf import settings
from django.views.decorators.csrf import csrf_exempt
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.orders.models import Order
from .models import Payment
from .serializers import PaymentSerializer

stripe.api_key = settings.STRIPE_SECRET_KEY


class CreateCheckoutSessionView(APIView):
    """
    Creates a Stripe Checkout Session for an existing order and returns the
    session URL for the frontend to redirect to.
    Body: {"order_id": <id>}
    """
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        order_id = request.data.get('order_id')
        try:
            order = Order.objects.get(id=order_id, user=request.user)
        except Order.DoesNotExist:
            return Response({'detail': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        if order.status != 'pending':
            return Response({'detail': 'Order is not pending payment.'}, status=status.HTTP_400_BAD_REQUEST)

        line_items = [{
            'price_data': {
                'currency': 'usd',
                'product_data': {'name': item.perfume_name},
                'unit_amount': int(item.unit_price * 100),
            },
            'quantity': item.quantity,
        } for item in order.items.all()]

        if order.shipping_fee:
            line_items.append({
                'price_data': {
                    'currency': 'usd',
                    'product_data': {'name': 'Shipping'},
                    'unit_amount': int(order.shipping_fee * 100),
                },
                'quantity': 1,
            })

        session = stripe.checkout.Session.create(
            mode='payment',
            payment_method_types=['card'],
            line_items=line_items,
            success_url=f"{settings.FRONTEND_URL}/orders/{order.id}?payment=success",
            cancel_url=f"{settings.FRONTEND_URL}/orders/{order.id}?payment=cancelled",
            metadata={'order_id': str(order.id), 'order_number': order.order_number},
        )

        payment, _ = Payment.objects.update_or_create(
            order=order,
            defaults={
                'provider': 'stripe',
                'amount': order.total,
                'stripe_checkout_session_id': session.id,
                'status': 'created',
            },
        )

        return Response({'checkout_url': session.url, 'session_id': session.id})


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def stripe_webhook(request):
    """
    Stripe sends events here (payment success, failure, refunds).
    Configure this URL in the Stripe dashboard and set STRIPE_WEBHOOK_SECRET.
    """
    payload = request.body
    sig_header = request.META.get('HTTP_STRIPE_SIGNATURE')

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, settings.STRIPE_WEBHOOK_SECRET)
    except (ValueError, stripe.error.SignatureVerificationError):
        return Response(status=status.HTTP_400_BAD_REQUEST)

    if event['type'] == 'checkout.session.completed':
        session = event['data']['object']
        order_id = session.get('metadata', {}).get('order_id')
        try:
            payment = Payment.objects.get(order_id=order_id)
            payment.status = 'succeeded'
            payment.stripe_payment_intent_id = session.get('payment_intent', '')
            payment.save()
            order = payment.order
            order.status = 'paid'
            order.save()
        except Payment.DoesNotExist:
            pass

    elif event['type'] == 'checkout.session.expired':
        session = event['data']['object']
        order_id = session.get('metadata', {}).get('order_id')
        Payment.objects.filter(order_id=order_id).update(status='failed')

    return Response(status=status.HTTP_200_OK)


class PaymentStatusView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, order_id):
        try:
            payment = Payment.objects.get(order_id=order_id, order__user=request.user)
        except Payment.DoesNotExist:
            return Response({'detail': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(PaymentSerializer(payment).data)

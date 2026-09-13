from django.urls import path
from .views import CreateCheckoutSessionView, stripe_webhook, PaymentStatusView

urlpatterns = [
    path('create-checkout-session/', CreateCheckoutSessionView.as_view(), name='create-checkout-session'),
    path('webhook/stripe/', stripe_webhook, name='stripe-webhook'),
    path('status/<int:order_id>/', PaymentStatusView.as_view(), name='payment-status'),
]

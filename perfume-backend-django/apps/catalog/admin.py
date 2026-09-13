from django.contrib import admin
from .models import Brand, Category, Perfume, ProductImage, StockMovement, Review


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


@admin.register(Perfume)
class PerfumeAdmin(admin.ModelAdmin):
    list_display = ('name', 'brand', 'category', 'price', 'stock_quantity', 'is_low_stock_display', 'is_active')
    list_filter = ('brand', 'category', 'gender', 'concentration', 'is_active', 'is_featured')
    search_fields = ('name', 'sku', 'brand__name')
    prepopulated_fields = {'slug': ('name',)}
    inlines = [ProductImageInline]

    def is_low_stock_display(self, obj):
        return obj.is_low_stock
    is_low_stock_display.boolean = True
    is_low_stock_display.short_description = 'Low stock'


@admin.register(StockMovement)
class StockMovementAdmin(admin.ModelAdmin):
    list_display = ('perfume', 'movement_type', 'quantity', 'created_at', 'created_by')
    list_filter = ('movement_type',)


admin.site.register(Brand)
admin.site.register(Category)
admin.site.register(Review)

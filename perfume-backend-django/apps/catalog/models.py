from django.db import models
from django.utils.text import slugify
from django.core.validators import MinValueValidator


class Brand(models.Model):
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    logo = models.ImageField(upload_to='brands/', blank=True, null=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Category(models.Model):
    """e.g. Eau de Parfum, Eau de Toilette, Attar, Gift Sets."""
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        verbose_name_plural = 'categories'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Perfume(models.Model):
    CONCENTRATION_CHOICES = [
        ('parfum', 'Parfum'),
        ('edp', 'Eau de Parfum'),
        ('edt', 'Eau de Toilette'),
        ('edc', 'Eau de Cologne'),
        ('attar', 'Attar / Oil'),
    ]
    GENDER_CHOICES = [
        ('men', 'Men'),
        ('women', 'Women'),
        ('unisex', 'Unisex'),
    ]

    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    brand = models.ForeignKey(Brand, related_name='perfumes', on_delete=models.CASCADE)
    category = models.ForeignKey(Category, related_name='perfumes', on_delete=models.SET_NULL, null=True)
    description = models.TextField(blank=True)
    top_notes = models.CharField(max_length=255, blank=True, help_text='Comma separated notes')
    heart_notes = models.CharField(max_length=255, blank=True)
    base_notes = models.CharField(max_length=255, blank=True)
    concentration = models.CharField(max_length=10, choices=CONCENTRATION_CHOICES, default='edp')
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, default='unisex')
    volume_ml = models.PositiveIntegerField(default=50, help_text='Bottle size in ml')

    price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    compare_at_price = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True,
        help_text='Original price, for showing a discount strike-through'
    )
    sku = models.CharField(max_length=64, unique=True)

    stock_quantity = models.PositiveIntegerField(default=0)
    low_stock_threshold = models.PositiveIntegerField(default=5)

    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(f"{self.brand.name}-{self.name}-{self.volume_ml}ml")
            self.slug = base_slug
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.brand.name} - {self.name} ({self.volume_ml}ml)"

    @property
    def in_stock(self):
        return self.stock_quantity > 0

    @property
    def is_low_stock(self):
        return 0 < self.stock_quantity <= self.low_stock_threshold

    @property
    def discount_percent(self):
        if self.compare_at_price and self.compare_at_price > self.price:
            return round((1 - (self.price / self.compare_at_price)) * 100)
        return 0


class ProductImage(models.Model):
    perfume = models.ForeignKey(Perfume, related_name='images', on_delete=models.CASCADE)
    image = models.ImageField(upload_to='perfumes/')
    alt_text = models.CharField(max_length=200, blank=True)
    is_primary = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['sort_order']

    def __str__(self):
        return f"Image for {self.perfume.name}"


class StockMovement(models.Model):
    """Audit trail of every stock change - restock, sale, adjustment, return."""
    MOVEMENT_TYPES = [
        ('restock', 'Restock'),
        ('sale', 'Sale'),
        ('return', 'Return'),
        ('adjustment', 'Manual Adjustment'),
        ('damaged', 'Damaged / Written off'),
    ]
    perfume = models.ForeignKey(Perfume, related_name='stock_movements', on_delete=models.CASCADE)
    movement_type = models.CharField(max_length=20, choices=MOVEMENT_TYPES)
    quantity = models.IntegerField(help_text='Positive to add stock, negative to remove')
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(
        'accounts.User', null=True, blank=True, on_delete=models.SET_NULL
    )

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.perfume.sku} {self.movement_type} {self.quantity}"

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        super().save(*args, **kwargs)
        if is_new:
            perfume = self.perfume
            perfume.stock_quantity = models.F('stock_quantity') + self.quantity
            perfume.save(update_fields=['stock_quantity'])


class Review(models.Model):
    perfume = models.ForeignKey(Perfume, related_name='reviews', on_delete=models.CASCADE)
    user = models.ForeignKey('accounts.User', on_delete=models.CASCADE)
    rating = models.PositiveSmallIntegerField()
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('perfume', 'user')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user} rated {self.perfume} {self.rating}/5"

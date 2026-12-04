from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta, date

class UserProfile(models.Model):
    ROLE_CHOICES = [
        ('farmer', 'Farmer'),
        ('customer', 'Customer / Consumer'),
        ('admin', 'AgriSense Admin'),
    ]
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='farmer')
    phone = models.CharField(max_length=20, blank=True)
    farm_location = models.CharField(max_length=150, default='Chennai, Tamil Nadu, India')
    farm_size_acres = models.FloatField(default=2.5)
    avatar = models.CharField(
        max_length=500,
        default='https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
    )

    def __str__(self):
        return f"{self.user.username} ({self.get_role_display()})"


class CropPlot(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active Cultivation'),
        ('harvested', 'Harvested & For Sale'),
    ]
    farmer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='crop_plots')
    crop_name = models.CharField(max_length=100)
    variety = models.CharField(max_length=100, default='Certified Organic Hybrid')
    sowing_date = models.DateField(default=date.today)
    duration_days = models.IntegerField(default=120, help_text="Total growth duration in days (dynamic)")
    acreage = models.FloatField(default=2.0)
    soil_type = models.CharField(max_length=100, default='Clayey Loam')
    expected_harvest_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    pre_order_price_per_kg = models.FloatField(default=45.0)
    total_subscribers = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.expected_harvest_date and self.sowing_date and self.duration_days:
            self.expected_harvest_date = self.sowing_date + timedelta(days=self.duration_days)
        super().save(*args, **kwargs)

    @property
    def days_elapsed(self):
        diff = (date.today() - self.sowing_date).days
        return max(1, diff)

    @property
    def days_remaining(self):
        rem = self.duration_days - self.days_elapsed
        return max(0, rem)

    @property
    def progress_percent(self):
        if self.duration_days <= 0:
            return 100
        pct = int((self.days_elapsed / self.duration_days) * 100)
        return min(100, max(1, pct))

    @property
    def current_stage(self):
        pct = self.progress_percent
        if pct < 15:
            return "Germination & Seedling"
        elif pct < 45:
            return "Vegetative Growth & Tillering"
        elif pct < 75:
            return "Flowering & Panicle Initiation"
        elif pct < 95:
            return "Grain Filling & Maturation"
        else:
            return "Ready for Harvest"

    def __str__(self):
        return f"{self.crop_name} ({self.farmer.username}) - Day {self.days_elapsed}/{self.duration_days}"


class DailyCropLog(models.Model):
    crop_plot = models.ForeignKey(CropPlot, on_delete=models.CASCADE, related_name='daily_logs')
    log_date = models.DateField(default=date.today)
    day_number = models.IntegerField(default=1)
    stage = models.CharField(max_length=100, default='Vegetative Growth')
    photo_url = models.CharField(
        max_length=500,
        default='https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=800&q=80'
    )
    notes = models.TextField(default='Field inspected. Healthy growth registered with optimal soil moisture.')
    health_status = models.CharField(max_length=50, default='Healthy & Vigorous')
    water_liters = models.FloatField(default=350.0)
    fertilizer_applied = models.CharField(max_length=150, default='Bio-compost (Basal dressing)')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-day_number']

    def __str__(self):
        return f"{self.crop_plot.crop_name} - Day {self.day_number} ({self.stage})"


class CropLibraryItem(models.Model):
    key = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=100)
    emoji = models.CharField(max_length=10, default='🌾')
    category = models.CharField(max_length=50, default='Grains')
    image = models.CharField(max_length=500)
    tagline = models.TextField()
    season = models.CharField(max_length=100)
    water_need = models.CharField(max_length=100)
    duration = models.CharField(max_length=100)
    optimal_ph = models.CharField(max_length=50)
    market_value = models.CharField(max_length=50)
    npk_n = models.FloatField(default=100)
    npk_p = models.FloatField(default=50)
    npk_k = models.FloatField(default=50)
    tips = models.TextField()

    def __str__(self):
        return f"{self.emoji} {self.name} ({self.category})"


class SupplyProduct(models.Model):
    CATEGORY_CHOICES = [
        ('Seeds', 'Certified Seeds'),
        ('Fertilizers', 'Bio & NPK Fertilizers'),
        ('Tools', 'Drip & Machinery'),
        ('Biocontrol', 'Pest & Organic Biocontrol'),
    ]
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='Seeds')
    price = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=50, default='Bag (50kg)')
    stock = models.IntegerField(default=100)
    image_url = models.CharField(max_length=500)
    description = models.TextField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} - ₹{self.price} / {self.unit}"


class CropSubscription(models.Model):
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='subscriptions')
    crop_plot = models.ForeignKey(CropPlot, on_delete=models.CASCADE, related_name='subscribers')
    quantity_kg = models.FloatField(default=25.0)
    total_price = models.DecimalField(max_digits=10, decimal_places=2, default=1125.00)
    status = models.CharField(max_length=50, default='Subscribed & Tracking Growth')
    delivery_address = models.CharField(max_length=250, default='Default Registered Address')
    contact_phone = models.CharField(max_length=30, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.customer.username} subscribed to {self.crop_plot.crop_name} ({self.quantity_kg} kg)"


class SupplyOrder(models.Model):
    ORDER_STATUS = [
        ('pending', 'Pending Confirmation'),
        ('confirmed', 'Confirmed & Packing'),
        ('shipped', 'In Transit / Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='supply_orders')
    product = models.ForeignKey(SupplyProduct, on_delete=models.CASCADE, related_name='orders')
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=30, choices=ORDER_STATUS, default='pending')
    shipping_address = models.CharField(max_length=255, default='Registered Address')
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Order #{self.id} - {self.product.title} by {self.user.username}"


class BlogCategory(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=100, unique=True)
    icon = models.CharField(max_length=40, default='article')

    class Meta:
        verbose_name_plural = 'Blog Categories'

    def __str__(self):
        return self.name


class BlogPost(models.Model):
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('published', 'Published'),
        ('archived', 'Archived'),
    ]
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='blog_posts')
    category = models.ForeignKey(BlogCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='posts')
    crop_plot = models.ForeignKey('CropPlot', on_delete=models.SET_NULL, null=True, blank=True, related_name='blog_posts')
    title = models.CharField(max_length=250)
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    summary = models.TextField(help_text="Short teaser for cards and meta descriptions")
    content = models.TextField(help_text="Full article body (supports markdown and rich text)")
    cover_image = models.CharField(
        max_length=500,
        default='https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='published')
    is_featured = models.BooleanField(default=False)
    views_count = models.PositiveIntegerField(default=0)
    read_time_minutes = models.PositiveIntegerField(default=4)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.slug:
            from django.utils.text import slugify
            import uuid
            base_slug = slugify(self.title)[:200]
            if not base_slug:
                base_slug = 'article'
            self.slug = f"{base_slug}-{uuid.uuid4().hex[:6]}"
        # Estimate reading time roughly 200 words per minute
        word_count = len(self.content.split())
        self.read_time_minutes = max(1, round(word_count / 200))
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} by {self.author.username}"


class Notification(models.Model):
    TYPE_CHOICES = [
        ('crop', 'Crop Update'),
        ('order', 'Order Status'),
        ('subscription', 'Subscription'),
        ('system', 'System Alert'),
    ]
    recipient = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='system')
    link = models.CharField(max_length=255, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Notification for {self.recipient.username}: {self.title}"


class AuditLog(models.Model):
    actor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='audit_actions')
    action = models.CharField(max_length=150)
    target = models.CharField(max_length=200, blank=True)
    details = models.TextField(blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"[{self.timestamp.strftime('%Y-%m-%d %H:%M')}] {self.action} by {self.actor}"


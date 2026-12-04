from django.contrib import admin
from .models import (
    UserProfile, CropPlot, DailyCropLog, CropLibraryItem, SupplyProduct, 
    CropSubscription, BlogPost, BlogCategory, SupplyOrder, Notification, AuditLog
)

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'phone', 'farm_location', 'farm_size_acres')
    list_filter = ('role', 'farm_location')
    search_fields = ('user__username', 'user__email', 'farm_location')


class DailyCropLogInline(admin.TabularInline):
    model = DailyCropLog
    extra = 1
    fields = ('day_number', 'log_date', 'stage', 'health_status', 'fertilizer_applied')


@admin.register(CropPlot)
class CropPlotAdmin(admin.ModelAdmin):
    list_display = ('crop_name', 'farmer', 'sowing_date', 'duration_days', 'days_elapsed', 'progress_percent', 'status')
    list_filter = ('status', 'crop_name')
    search_fields = ('crop_name', 'farmer__username', 'variety')
    inlines = [DailyCropLogInline]


@admin.register(DailyCropLog)
class DailyCropLogAdmin(admin.ModelAdmin):
    list_display = ('crop_plot', 'day_number', 'log_date', 'stage', 'health_status', 'created_at')
    list_filter = ('stage', 'health_status')
    search_fields = ('crop_plot__crop_name', 'notes')


@admin.register(CropLibraryItem)
class CropLibraryItemAdmin(admin.ModelAdmin):
    list_display = ('emoji', 'name', 'category', 'season', 'duration', 'optimal_ph', 'market_value')
    list_filter = ('category', 'season')
    search_fields = ('name', 'category', 'tagline')


@admin.register(SupplyProduct)
class SupplyProductAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'price', 'unit', 'stock', 'is_active')
    list_filter = ('category', 'is_active')
    search_fields = ('title', 'description')
    list_editable = ('price', 'stock', 'is_active')


@admin.register(CropSubscription)
class CropSubscriptionAdmin(admin.ModelAdmin):
    list_display = ('customer', 'crop_plot', 'quantity_kg', 'total_price', 'status', 'created_at')
    list_filter = ('status',)
    search_fields = ('customer__username', 'crop_plot__crop_name')


@admin.register(BlogCategory)
class BlogCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'icon')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'category', 'status', 'is_featured', 'views_count', 'created_at')
    list_filter = ('status', 'is_featured', 'category')
    search_fields = ('title', 'content', 'author__username')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(SupplyOrder)
class SupplyOrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'product', 'quantity', 'total_price', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('user__username', 'product__title')


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('recipient', 'title', 'notification_type', 'is_read', 'created_at')
    list_filter = ('notification_type', 'is_read')
    search_fields = ('recipient__username', 'title', 'message')


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ('timestamp', 'actor', 'action', 'target', 'ip_address')
    list_filter = ('action', 'timestamp')
    search_fields = ('actor__username', 'action', 'target', 'details')


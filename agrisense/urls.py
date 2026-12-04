from django.contrib import admin
from django.urls import path
from agri_core import views

urlpatterns = [
    # Built-in Django Admin
    path('admin/', admin.site.urls),

    # Proper Landing Page
    path('', views.landing_page, name='landing_page'),

    # Authentication & User State
    path('login/<str:role>/', views.auth_login, name='auth_login'),
    path('register/<str:role>/', views.auth_register, name='auth_register'),
    path('demo-login/<str:role>/', views.demo_login, name='demo_login'),
    path('logout/', views.auth_logout, name='auth_logout'),

    # 3 Role Dashboards (Sidebar Layouts)
    path('farmer/', views.farmer_dashboard, name='farmer_dashboard'),
    path('customer/', views.customer_dashboard, name='customer_dashboard'),
    path('admin-portal/', views.admin_dashboard, name='admin_dashboard'),

    # Blog System Endpoints
    path('blog/', views.blog_index, name='blog_index'),
    path('blog/<slug:slug>/', views.blog_detail, name='blog_detail'),
    path('api/blog/save/', views.api_save_blog_post, name='api_save_blog_post'),
    path('api/blog/delete/<int:post_id>/', views.api_delete_blog_post, name='api_delete_blog_post'),
    path('api/admin/blog/toggle/<int:post_id>/', views.api_admin_toggle_blog_status, name='api_admin_toggle_blog_status'),

    # Farmer Dynamic Crop Actions
    path('api/farmer/crops/<int:plot_id>/edit/', views.farmer_crop_edit, name='farmer_crop_edit'),
    path('api/farmer/crops/<int:plot_id>/delete/', views.farmer_crop_delete, name='farmer_crop_delete'),

    # Order & Store Actions
    path('api/store/order/', views.api_place_order, name='api_place_order'),
    path('api/admin/orders/<int:order_id>/status/', views.api_admin_update_order, name='api_admin_update_order'),

    # Live Weather Open-Meteo Integration
    path('api/weather/live/', views.api_live_weather, name='api_live_weather'),

    # Machine Learning & AI Predictor
    path('api/predict/', views.api_predict, name='api_predict'),
    path('api/crops/create-plot/', views.api_create_crop_plot, name='api_create_crop_plot'),
    path('api/crops/add-log/', views.api_add_daily_log, name='api_add_daily_log'),
    path('api/customer/subscribe/', views.api_subscribe_crop, name='api_subscribe_crop'),
    path('api/customer/subscriptions/<int:sub_id>/cancel/', views.api_customer_cancel_subscription, name='api_customer_cancel_subscription'),
    path('api/farmer/subscriptions/<int:sub_id>/status/', views.api_farmer_update_subscription_status, name='api_farmer_update_subscription_status'),
    path('api/farmer/subscriptions/<int:sub_id>/notify/', views.api_farmer_notify_subscriber, name='api_farmer_notify_subscriber'),

    # Admin Management Endpoints
    path('api/admin/users/<int:user_id>/', views.api_admin_update_user, name='api_admin_update_user'),
    path('api/admin/add-crop/', views.api_admin_add_crop, name='api_admin_add_crop'),
    path('api/admin/crops/<int:crop_id>/delete/', views.api_admin_delete_crop, name='api_admin_delete_crop'),
    path('api/admin/add-product/', views.api_admin_add_product, name='api_admin_add_product'),
    path('api/admin/products/<int:product_id>/delete/', views.api_admin_delete_product, name='api_admin_delete_product'),

    # Common Profile & Notification Endpoints
    path('api/notifications/<int:notif_id>/read/', views.api_mark_notification_read, name='api_mark_notification_read'),
    path('api/profile/update/', views.api_update_profile, name='api_update_profile'),

    # Direct Camera & Photo File Upload Endpoint
    path('api/upload/photo/', views.api_upload_photo, name='api_upload_photo'),
]

from django.conf import settings
from django.conf.urls.static import static
if settings.DEBUG or True:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

import os
import django
from datetime import date, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'agrisense.settings')
django.setup()

from django.contrib.auth.models import User
from agri_core.models import UserProfile, CropPlot, DailyCropLog, CropLibraryItem, SupplyProduct
from crop_data import CROPS_INFO

def seed():
    print("Seeding database...")

    # 1. Superuser / Admin
    admin_user, _ = User.objects.get_or_create(username='admin', defaults={'email': 'admin@agrisense.io', 'is_staff': True, 'is_superuser': True})
    admin_user.set_password('admin123')
    admin_user.save()
    UserProfile.objects.update_or_create(
        user=admin_user,
        defaults={
            'role': 'admin',
            'farm_location': 'AgriSense Headquarters, Chennai',
            'avatar': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80'
        }
    )

    # 2. Farmer Rajesh
    farmer_user, _ = User.objects.get_or_create(username='farmer_rajesh', defaults={'email': 'farmer@agrisense.io'})
    farmer_user.set_password('farmer123')
    farmer_user.save()
    UserProfile.objects.update_or_create(
        user=farmer_user,
        defaults={
            'role': 'farmer',
            'phone': '+91 98765 43210',
            'farm_location': 'Thanjavur, Cauvery Delta, Tamil Nadu',
            'farm_size_acres': 4.5,
            'avatar': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
        }
    )

    # 3. Customer / Consumer Ananya
    customer_user, _ = User.objects.get_or_create(username='consumer_ananya', defaults={'email': 'consumer@agrisense.io'})
    customer_user.set_password('user123')
    customer_user.save()
    UserProfile.objects.update_or_create(
        user=customer_user,
        defaults={
            'role': 'customer',
            'phone': '+91 91234 56789',
            'farm_location': 'Chennai, Tamil Nadu',
            'avatar': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80'
        }
    )

    # 4. Seed 22 Crop Library Items
    for key, c in CROPS_INFO.items():
        npk = c.get('npk_ratio', {'N': 100, 'P': 50, 'K': 50})
        CropLibraryItem.objects.update_or_create(
            key=key,
            defaults={
                'name': c['name'],
                'emoji': c['emoji'],
                'category': c['category'],
                'image': c['image'],
                'tagline': c['tagline'],
                'season': c['season'],
                'water_need': c['water_need'],
                'duration': c['duration'],
                'optimal_ph': c['optimal_ph'],
                'market_value': c['market_value'],
                'npk_n': npk.get('N', 100),
                'npk_p': npk.get('P', 50),
                'npk_k': npk.get('K', 50),
                'tips': c['tips']
            }
        )

    # 5. Seed Active Farm Crops with Dynamic Duration
    today = date.today()
    sow_rice = today - timedelta(days=48)
    paddy_plot, _ = CropPlot.objects.update_or_create(
        farmer=farmer_user,
        crop_name='Rice (CR-1009 Sub-1)',
        defaults={
            'variety': 'Flood-Tolerant Organic Paddy',
            'sowing_date': sow_rice,
            'duration_days': 135, # Dynamic days
            'acreage': 3.0,
            'soil_type': 'Delta Alluvial Clay Loam',
            'status': 'active',
            'pre_order_price_per_kg': 42.0,
            'total_subscribers': 18
        }
    )

    # Seed daily logs for paddy
    logs_data = [
        (1, sow_rice, 'Sowing & Land Prep', 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80', 'Field puddled and leveled. Sown certified pre-germinated paddy seeds with organic compost.', 'Healthy', 1200, 'Compost 4 tons'),
        (15, sow_rice + timedelta(days=15), 'Seedling & Early Tillering', 'https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=800&q=80', 'Seedlings developed 4 leaves. Standing water maintained at 2 cm. High root establishment.', 'Vigorous', 800, 'Neem cake supplement'),
        (32, sow_rice + timedelta(days=32), 'Active Tillering Phase', 'https://images.unsplash.com/photo-1585994192701-f1a505c8574a?auto=format&fit=crop&w=800&q=80', 'Dense tillering (14-16 tillers per hill). Weeding completed. Pheromone traps installed for stem borer prevention.', 'Optimal', 650, '1st Top Dressing (Urea + MOP)'),
        (48, today, 'Panicle Initiation Stage', 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=800&q=80', 'Panicles emerging cleanly. Strong emerald canopy with zero pest signs. Soil moisture steady.', 'Peak Health & Thriving', 500, 'Foliar micronutrient spray')
    ]

    for day_num, dt, stg, pic, note, hlth, wtr, frt in logs_data:
        DailyCropLog.objects.update_or_create(
            crop_plot=paddy_plot,
            day_number=day_num,
            defaults={
                'log_date': dt,
                'stage': stg,
                'photo_url': pic,
                'notes': note,
                'health_status': hlth,
                'water_liters': wtr,
                'fertilizer_applied': frt
            }
        )

    # Seed Supply Products
    products_data = [
        ('CR-1009 Sub-1 Certified Paddy Seed', 'Seeds', 950.00, 'Bag (10kg)', 120, 'https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=500&q=80', 'Government-certified flood-tolerant seeds with >92% germination rate.'),
        ('Azospirillum & PSB Bio-Fertilizer', 'Fertilizers', 420.00, 'Pack (5kg)', 250, 'https://images.unsplash.com/photo-1585994192701-f1a505c8574a?auto=format&fit=crop&w=500&q=80', 'Enriched bio-fertilizer fixing atmospheric nitrogen and mobilizing soil phosphates.'),
        ('Precision Drip Irrigation Kit (1 Acre)', 'Tools', 24500.00, 'Full 1-Acre Kit', 15, 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=500&q=80', 'Subsidized drip laterals, screen filter, venturi injector, and pressure gauges.'),
        ('Beauveria Bassiana Bio-Pesticide', 'Biocontrol', 380.00, 'Bottle (1 Liter)', 80, 'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=500&q=80', 'Eco-friendly fungal spore suspension effective against borers, thrips, and caterpillars.')
    ]

    for title, cat, price, unit, stock, img, desc in products_data:
        SupplyProduct.objects.update_or_create(
            title=title,
            defaults={
                'category': cat,
                'price': price,
                'unit': unit,
                'stock': stock,
                'image_url': img,
                'description': desc,
                'is_active': True
            }
        )

    # 6. Seed Subscriptions
    from agri_core.models import CropSubscription, SupplyOrder, BlogCategory, BlogPost, Notification, AuditLog
    CropSubscription.objects.get_or_create(
        customer=customer_user,
        crop_plot=paddy_plot,
        defaults={
            'quantity_kg': 50.0,
            'total_price': 2100.00,
            'status': 'Active & Tracking Growth',
            'delivery_address': 'Flat 4B, Emerald Heights, Chennai, Tamil Nadu',
            'contact_phone': '+91 91234 56789'
        }
    )

    # 7. Seed Supply Orders
    p1 = SupplyProduct.objects.first()
    if p1:
        SupplyOrder.objects.get_or_create(
            user=farmer_user,
            product=p1,
            defaults={
                'quantity': 2,
                'unit_price': p1.price,
                'total_price': p1.price * 2,
                'status': 'confirmed',
                'shipping_address': 'Farm Plot 12, Cauvery Basin, Thanjavur',
                'notes': 'Deliver before next week sowing schedule'
            }
        )

    # 8. Seed Blog Categories
    cat_smart, _ = BlogCategory.objects.get_or_create(name='Smart Ag & AI', slug='smart-ag-ai', icon='psychiatry')
    cat_soil, _ = BlogCategory.objects.get_or_create(name='Soil & Nutrient Care', slug='soil-nutrient-care', icon='biotech')
    cat_market, _ = BlogCategory.objects.get_or_create(name='Direct Farm Market', slug='direct-farm-market', icon='storefront')
    cat_weather, _ = BlogCategory.objects.get_or_create(name='Climate & Irrigation', slug='climate-irrigation', icon='water_drop')

    # 9. Seed Blog Posts
    BlogPost.objects.get_or_create(
        slug='optimizing-npk-ratios-delta-paddy-cultivation',
        defaults={
            'author': farmer_user,
            'category': cat_soil,
            'title': 'Optimizing N-P-K Ratios for Delta Alluvial Paddy: A Farmer Journal',
            'summary': 'How precision soil testing and targeted nitrogen top-dressing boosted our tillering counts by 28% without synthetic overdosing.',
            'content': """### Why Balancing Soil Nutrients is Key to Sustainable Yields

Over-applying chemical urea has been a historic bottleneck for Cauvery delta farmers. During this kharif cycle, we utilized the AgriSense AI soil analysis engine to recalibrate our basal compost ratios.

#### Key Field Observations:
1. **Basal Application:** 4 metric tons of well-rotted bio-compost per hectare, mixed with Azospirillum and Phosphate Solubilizing Bacteria (PSB).
2. **Panicle Initiation:** Split application of nitrogen at Day 45 ensured zero leaf burn while promoting vigorous panicle emergence.
3. **Moisture Synchronization:** Drip fertigation kept moisture at optimal 75% field capacity, preventing root asphyxiation during intermittent rains.

> *"Precision agriculture is not about using more inputs; it is about delivering the exact gram of nutrient when the root is hungriest."*

By sharing our daily field logs directly with consumer subscribers, we established complete transparency. Buyers know exactly what went into the soil before the grain reaches their dinner table.""",
            'cover_image': 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80',
            'status': 'published',
            'is_featured': True,
            'views_count': 1420
        }
    )

    BlogPost.objects.get_or_create(
        slug='how-ai-crop-prediction-transforms-farm-roi',
        defaults={
            'author': admin_user,
            'category': cat_smart,
            'title': 'How Machine Learning is Reshaping Crop Selection and Farm ROI',
            'summary': 'An in-depth look at Random Forest classification based on temperature, humidity, rainfall, and soil chemical signatures.',
            'content': """### Data-Driven Farming vs Traditional Intuition

Every farming season begins with a high-stakes decision: *Which crop guarantees the highest survival rate and market price given the seasonal forecast?*

#### The Multi-Factor Equation
Traditional farmers rely on ancestral calendars. However, erratic monsoons and shifting microclimates require multi-parameter mathematical modeling:
- Soil Nitrogen (N), Phosphorus (P), Potassium (K)
- Soil pH balance (acidity vs alkalinity)
- Rainfall patterns (mm)
- Average ambient temperature and relative humidity

By training our Random Forest ensemble across thousands of validated agronomic records, AgriSense achieves over 95% recommendation fidelity. Farmers enter 7 parameters and receive not only the best primary match, but also alternative cash crops and corrective soil diagnostic directives.""",
            'cover_image': 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&w=1200&q=80',
            'status': 'published',
            'is_featured': False,
            'views_count': 980
        }
    )

    # 10. Seed Notifications
    Notification.objects.get_or_create(
        recipient=farmer_user,
        title='Subscribers Growing!',
        defaults={
            'message': 'Ananya subscribed to 50 kg of your Rice (CR-1009 Sub-1) plot!',
            'notification_type': 'subscription',
            'link': '/farmer/'
        }
    )
    Notification.objects.get_or_create(
        recipient=customer_user,
        title='Day 48 Crop Photo Uploaded',
        defaults={
            'message': 'Farmer Rajesh uploaded a new photo of your subscribed Rice plot: Panicle Initiation Stage.',
            'notification_type': 'crop',
            'link': '/customer/'
        }
    )

    # 11. Seed Audit Log
    AuditLog.objects.get_or_create(
        actor=admin_user,
        action='System Initialized',
        defaults={
            'target': 'AgriSense Production Master',
            'details': 'Initial seeding of crops, admin accounts, and catalog products completed.',
            'ip_address': '127.0.0.1'
        }
    )

    print("Database seeding completed successfully with blogs, orders, notifications, and logs!")

if __name__ == '__main__':
    seed()


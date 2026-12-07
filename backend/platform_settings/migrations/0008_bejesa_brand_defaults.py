from django.db import migrations, models


def migrate_legacy_defaults(apps, schema_editor):
    configuration = apps.get_model("platform_settings", "PlatformConfiguration")
    queryset = configuration.objects.using(schema_editor.connection.alias)
    queryset.filter(marketplace_name="Marketlift").update(marketplace_name="Bejesa")
    queryset.filter(support_email="support@marketlift.local").update(
        support_email="support@bejesa.com"
    )


class Migration(migrations.Migration):
    dependencies = [
        ("platform_settings", "0007_staging_brazil_billing_catalog"),
    ]

    operations = [
        migrations.AlterField(
            model_name="platformconfiguration",
            name="marketplace_name",
            field=models.CharField(default="Bejesa", max_length=100),
        ),
        migrations.AlterField(
            model_name="platformconfiguration",
            name="support_email",
            field=models.EmailField(default="support@bejesa.com", max_length=254),
        ),
        migrations.RunPython(migrate_legacy_defaults, migrations.RunPython.noop),
    ]

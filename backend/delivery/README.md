# Driver delivery domain

Reserved for the additive Django delivery domain. No app registration, migrations or runtime code yet. Begin D01/D02 in ../../docs/delivery/IMPLEMENTATION.md. Existing payments.DeliveryRider, DeliveryAssignment, Order, Shipment and commerce delivery services are authoritative; do not create duplicates or move existing models. Implement new onboarding, dispatch and operational services as additive contracts, preserve legacy compatibility and feature gates.

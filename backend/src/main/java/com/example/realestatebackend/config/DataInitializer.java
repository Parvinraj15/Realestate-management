package com.example.realestatebackend.config;

import com.example.realestatebackend.model.*;
import com.example.realestatebackend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Set;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedDatabase(
            RoleRepository roleRepo,
            UserRepository userRepo,
            PropertyCategoryRepository categoryRepo,
            PropertyRepository propertyRepo,
            EnquiryRepository enquiryRepo,
            AppointmentRepository appointmentRepo,
            PasswordEncoder passwordEncoder) {
        return args -> {
            Role adminRole = roleRepo.findByName("ADMIN").orElseGet(() -> roleRepo.save(new Role("ADMIN")));
            Role ownerRole = roleRepo.findByName("OWNER").orElseGet(() -> roleRepo.save(new Role("OWNER")));
            Role buyerRole = roleRepo.findByName("BUYER").orElseGet(() -> roleRepo.save(new Role("BUYER")));

            if (categoryRepo.count() == 0) {
                categoryRepo.saveAll(List.of(
                        new PropertyCategory("Apartments", "Modern urban apartments and penthouses", "building"),
                        new PropertyCategory("Houses", "Independent family homes in residential neighborhoods", "house"),
                        new PropertyCategory("Villas", "Luxury villas with private gardens and pools", "gem"),
                        new PropertyCategory("Residential Land", "Prime plots ready for residential construction", "map"),
                        new PropertyCategory("Commercial Buildings", "Multi-story commercial complexes and plazas", "briefcase"),
                        new PropertyCategory("Shops", "High-visibility retail shops in commercial hubs", "shop"),
                        new PropertyCategory("Office Spaces", "Ready-to-move corporate and coworking offices", "laptop")
                ));
            }

            User admin = userRepo.findByUsername("admin").orElseGet(() -> {
                User u = new User();
                u.setUsername("admin");
                u.setFullName("Platform Administrator");
                u.setEmail("admin@crestviewrealty.com");
                u.setPhone("+1-555-0100");
                u.setPassword(passwordEncoder.encode("password123"));
                u.setEnabled(true);
                u.setRoles(Set.of(adminRole));
                return userRepo.save(u);
            });

            User owner1 = userRepo.findByUsername("owner1").orElseGet(() -> {
                User u = new User();
                u.setUsername("owner1");
                u.setFullName("Parvin Bavin (Chennai Estates)");
                u.setEmail("parvinbavin145@gmail.com");
                u.setPhone("+91 9025084941");
                u.setPassword(passwordEncoder.encode("password123"));
                u.setEnabled(true);
                u.setRoles(Set.of(ownerRole));
                return userRepo.save(u);
            });

            User owner2 = userRepo.findByUsername("owner2").orElseGet(() -> {
                User u = new User();
                u.setUsername("owner2");
                u.setFullName("Sophia Sterling");
                u.setEmail("owner2@crestviewrealty.com");
                u.setPhone("+1-555-0188");
                u.setPassword(passwordEncoder.encode("password123"));
                u.setEnabled(true);
                u.setRoles(Set.of(ownerRole));
                return userRepo.save(u);
            });

            User buyer1 = userRepo.findByUsername("buyer1").orElseGet(() -> {
                User u = new User();
                u.setUsername("buyer1");
                u.setFullName("Liam Mercer");
                u.setEmail("buyer1@crestviewrealty.com");
                u.setPhone("+1-555-0199");
                u.setPassword(passwordEncoder.encode("password123"));
                u.setEnabled(true);
                u.setRoles(Set.of(buyerRole));
                return userRepo.save(u);
            });

            if (propertyRepo.count() == 0) {
                Property p1 = buildProperty(
                        owner1,
                        categoryRepo.findByNameIgnoreCase("Villas").orElse(null),
                        "Marina Bay Luxury Waterfront Villa",
                        "Architectural masterpiece featuring floor-to-ceiling ocean views, private infinity pool, smart home automation, landscaped courtyard, and chef's marble kitchen.",
                        PropertyType.VILLA, TransactionType.BUY, new BigDecimal("1850000"),
                        "420 Ocean Boulevard", "Miami", "Florida", "33139",
                        5, 5, 4600.0,
                        "Infinity Pool,Smart Home,Private Garage,Ocean View,24/7 Security,Home Theater",
                        25.7617, -80.1918, true, true, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
                                "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property p2 = buildProperty(
                        owner1,
                        categoryRepo.findByNameIgnoreCase("Apartments").orElse(null),
                        "Skyline Tower Executive Penthouse",
                        "Sunlit corner penthouse in the financial district with wrap-around terrace, concierge desk, rooftop fitness lounge, and direct metro connectivity.",
                        PropertyType.APARTMENT, TransactionType.RENT, new BigDecimal("4200"),
                        "880 Madison Avenue", "New York", "New York", "10021",
                        3, 3, 2150.0,
                        "Concierge,Fitness Center,Rooftop Lounge,Balcony,Central AC,Covered Parking",
                        40.7711, -73.9640, true, true, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
                                "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property p3 = buildProperty(
                        owner2,
                        categoryRepo.findByNameIgnoreCase("Houses").orElse(null),
                        "Oakridge Modern Craftsman Family Home",
                        "Warm timber-and-stone family residence nestled near top-rated schools, featuring hardwood floors, solar roof panels, and a spacious backyard deck.",
                        PropertyType.HOUSE, TransactionType.BUY, new BigDecimal("745000"),
                        "145 Oakridge Lane", "Austin", "Texas", "78704",
                        4, 3, 2950.0,
                        "Solar Panels,Backyard Deck,Two-Car Garage,Fireplace,Walk-in Closets",
                        30.2500, -97.7500, true, true, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
                                "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property p4 = buildProperty(
                        owner2,
                        categoryRepo.findByNameIgnoreCase("Office Spaces").orElse(null),
                        "Apex Tech Hub Grade-A Office Suite",
                        "Turnkey corporate office floor with acoustic conference rooms, fiber internet backbone, reception lobby, and ergonomic workstations for 45+ staff.",
                        PropertyType.OFFICE_SPACE, TransactionType.RENT, new BigDecimal("6800"),
                        "500 Market Street, Suite 900", "San Francisco", "California", "94105",
                        0, 4, 3800.0,
                        "High-Speed Fiber,Conference Rooms,24/7 Access,Reception,Cafeteria,EV Charging",
                        37.7897, -122.4000, true, false, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
                                "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property p5 = buildProperty(
                        owner1,
                        categoryRepo.findByNameIgnoreCase("Shops").orElse(null),
                        "Harborwalk High-Street Retail Boutique",
                        "Corner retail storefront with 28-foot glass frontage, high pedestrian footfall, dedicated storage room, and signage rights.",
                        PropertyType.SHOP, TransactionType.RENT, new BigDecimal("3500"),
                        "72 Promenade Walk", "Seattle", "Washington", "98101",
                        0, 2, 1450.0,
                        "Corner Frontage,Display Windows,Storage Room,HVAC,Security Cameras",
                        47.6097, -122.3422, true, false, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property p6 = buildProperty(
                        owner2,
                        categoryRepo.findByNameIgnoreCase("Commercial Buildings").orElse(null),
                        "Beacon Square Commercial Plaza",
                        "Four-story LEED-certified commercial investment property with multi-tenant income history, basement parking, and dual passenger elevators.",
                        PropertyType.COMMERCIAL_BUILDING, TransactionType.BUY, new BigDecimal("3250000"),
                        "910 Congress Parkway", "Chicago", "Illinois", "60607",
                        0, 10, 14200.0,
                        "Dual Elevators,Basement Parking,Backup Generator,Fire Suppression,LEED Certified",
                        41.8756, -87.6410, true, true, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property p7 = buildProperty(
                        owner1,
                        categoryRepo.findByNameIgnoreCase("Residential Land").orElse(null),
                        "Emerald Ridge Scenic Residential Plot",
                        "Level, utility-ready residential land parcel with paved road access, municipal water hookup, and panoramic mountain views.",
                        PropertyType.RESIDENTIAL_LAND, TransactionType.BUY, new BigDecimal("295000"),
                        "Plot 18, Emerald Ridge", "Denver", "Colorado", "80202",
                        0, 0, 8500.0,
                        "Paved Road Access,Water & Power Ready,Gated Community,Mountain View",
                        39.7392, -104.9903, true, true, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property p8 = buildProperty(
                        owner2,
                        categoryRepo.findByNameIgnoreCase("Apartments").orElse(null),
                        "Harborview Modern Loft Residence",
                        "Newly listed waterfront loft with floor-to-ceiling windows, private balcony, and smart climate control.",
                        PropertyType.APARTMENT, TransactionType.BUY, new BigDecimal("540000"),
                        "215 Pier Avenue", "San Diego", "California", "92101",
                        2, 2, 1380.0,
                        "Ocean View,Smart Home,Gym,Covered Parking",
                        32.7157, -117.1611, true, false, PropertyStatus.PENDING,
                        List.of(
                                "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                // Chennai, Tamil Nadu Land & Property Listings
                Property ch1 = buildProperty(
                        owner1,
                        categoryRepo.findByNameIgnoreCase("Residential Land").orElse(null),
                        "OMR Sholinganallur Prime Residential Land",
                        "CMDA & DTCP approved corner residential plot on Old Mahabalipuram Road (OMR) IT Corridor with 40-ft blacktop road, EB connection, and groundwater availability.",
                        PropertyType.RESIDENTIAL_LAND, TransactionType.BUY, new BigDecimal("185000"),
                        "Plot 42, Rajiv Gandhi Salai, Sholinganallur", "Chennai", "Tamil Nadu", "600119",
                        0, 0, 4800.0,
                        "CMDA Approved,40ft Blacktop Road,EB Power,Sweet Groundwater,Gated Layout",
                        12.9010, 80.2279, true, true, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
                                "https://images.unsplash.com/photo-1513584684374-8bab748fbf90?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property ch2 = buildProperty(
                        owner2,
                        categoryRepo.findByNameIgnoreCase("Residential Land").orElse(null),
                        "ECR Neelankarai Coastal Villa Plot",
                        "Premium beachside residential land parcel 400 meters from Neelankarai Beach on East Coast Road (ECR), ideal for luxury villa construction.",
                        PropertyType.RESIDENTIAL_LAND, TransactionType.BUY, new BigDecimal("265000"),
                        "Plot 9, Sea Breeze Avenue, Neelankarai, ECR", "Chennai", "Tamil Nadu", "600115",
                        0, 0, 3600.0,
                        "Near Beach,Compound Wall,CMDA Approved,24/7 Security,Avenue Trees",
                        12.9492, 80.2584, true, true, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property ch3 = buildProperty(
                        owner1,
                        categoryRepo.findByNameIgnoreCase("Residential Land").orElse(null),
                        "Tambaram West DTCP Residential Plot",
                        "Ready-to-build residential land near Tambaram Railway Station and Outer Ring Road with clear patta title and street lighting.",
                        PropertyType.RESIDENTIAL_LAND, TransactionType.BUY, new BigDecimal("78000"),
                        "Plot 14, Mudichur Road, Tambaram West", "Chennai", "Tamil Nadu", "600045",
                        0, 0, 2400.0,
                        "Clear Patta Title,Street Lights,Metro & Rail Access,Drainage Ready",
                        12.9249, 80.1000, true, false, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property ch4 = buildProperty(
                        owner2,
                        categoryRepo.findByNameIgnoreCase("Villas").orElse(null),
                        "Anna Nagar West Independent Luxury Villa",
                        "Spacious 4-bedroom Vaastu-compliant independent villa with teakwood interiors, covered car parking, and rooftop terrace garden.",
                        PropertyType.VILLA, TransactionType.BUY, new BigDecimal("410000"),
                        "28 Second Avenue, Anna Nagar West", "Chennai", "Tamil Nadu", "600040",
                        4, 4, 3400.0,
                        "Vaastu Compliant,Covered Parking,Terrace Garden,Power Backup,Modular Kitchen",
                        13.0850, 80.2101, true, false, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property ch5 = buildProperty(
                        owner1,
                        categoryRepo.findByNameIgnoreCase("Office Spaces").orElse(null),
                        "Guindy IT Park Grade-A Office Floor",
                        "Furnished commercial office space adjacent to Guindy Metro Station with conference rooms, central AC, and 100% DG backup.",
                        PropertyType.OFFICE_SPACE, TransactionType.RENT, new BigDecimal("3200"),
                        "112 Mount Road, Guindy Industrial Estate", "Chennai", "Tamil Nadu", "600032",
                        0, 3, 3500.0,
                        "Metro Adjacent,100% Power Backup,Central AC,Conference Rooms,Basement Parking",
                        13.0067, 80.2206, true, false, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property ch6 = buildProperty(
                        owner1,
                        categoryRepo.findByNameIgnoreCase("Villas").orElse(null),
                        "ECR Palavakkam Sea-View Rental Villa",
                        "Fully furnished 4-bedroom coastal rental villa with private lawn, pool deck, modular kitchen, and 24/7 gated security on East Coast Road.",
                        PropertyType.VILLA, TransactionType.RENT, new BigDecimal("85000"),
                        "18 Coastal Palms Lane, Palavakkam, ECR", "Chennai", "Tamil Nadu", "600041",
                        4, 4, 3800.0,
                        "Private Pool,Lawn Garden,Sea Breeze,24/7 Security,Furnished,Covered Parking",
                        12.9615, 80.2591, true, true, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                // Additional Datasets ensuring EVERY category has both BUY and RENT listings
                Property catAptBuy = buildProperty(
                        owner1,
                        categoryRepo.findByNameIgnoreCase("Apartments").orElse(null),
                        "Adyar Riverfront Luxury 3BHK Apartment",
                        "Corner 3BHK apartment overlooking Adyar Estuary with Italian marble flooring, modular kitchen, club house, and EV charging.",
                        PropertyType.APARTMENT, TransactionType.BUY, new BigDecimal("14500000"),
                        "14 Boat Club Road, Adyar", "Chennai", "Tamil Nadu", "600020",
                        3, 3, 1950.0,
                        "River View,Club House,Swimming Pool,EV Charging,24/7 Security,Lift",
                        13.0064, 80.2575, true, true, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property catHouseRent = buildProperty(
                        owner2,
                        categoryRepo.findByNameIgnoreCase("Houses").orElse(null),
                        "Velachery Garden Independent Family House",
                        "Peaceful 3-bedroom independent house for rent with private porch, rainwater harvesting, covered parking, and proximity to Phoenix MarketCity.",
                        PropertyType.HOUSE, TransactionType.RENT, new BigDecimal("42000"),
                        "22 Bypass Road, Velachery", "Chennai", "Tamil Nadu", "600042",
                        3, 3, 2100.0,
                        "Private Garden,Covered Parking,Rainwater Harvesting,Semi-Furnished,Power Backup",
                        12.9815, 80.2180, true, false, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property catLandRent = buildProperty(
                        owner1,
                        categoryRepo.findByNameIgnoreCase("Residential Land").orElse(null),
                        "Porur Highway Commercial-Use Lease Land",
                        "Level open land parcel available on long-term lease near Porur Junction, ideal for nursery, EV hub, or modular parking yard.",
                        PropertyType.RESIDENTIAL_LAND, TransactionType.RENT, new BigDecimal("55000"),
                        "Plot 7, Mount Poonamallee Road, Porur", "Chennai", "Tamil Nadu", "600116",
                        0, 0, 6000.0,
                        "Main Road Access,EB 3-Phase Connection,Compound Gate,Water Borewell",
                        13.0382, 80.1565, true, false, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property catCommRent = buildProperty(
                        owner2,
                        categoryRepo.findByNameIgnoreCase("Commercial Buildings").orElse(null),
                        "T. Nagar Sterling Commercial Tower (Full Floor)",
                        "Prime commercial building floor on Usman Road with glass facade, central HVAC, fire safety compliance, and high retail visibility.",
                        PropertyType.COMMERCIAL_BUILDING, TransactionType.RENT, new BigDecimal("225000"),
                        "94 Usman Road, T. Nagar", "Chennai", "Tamil Nadu", "600017",
                        0, 6, 7500.0,
                        "Glass Facade,Central HVAC,Dual Elevators,100% DG Backup,Basement Parking",
                        13.0418, 80.2341, true, false, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property catShopBuy = buildProperty(
                        owner1,
                        categoryRepo.findByNameIgnoreCase("Shops").orElse(null),
                        "Nungambakkam High Road Boutique Shop",
                        "Freehold ground-floor retail showroom on Nungambakkam High Road with dedicated customer parking and high footfall.",
                        PropertyType.SHOP, TransactionType.BUY, new BigDecimal("18500000"),
                        "56 Nungambakkam High Road", "Chennai", "Tamil Nadu", "600034",
                        0, 2, 1650.0,
                        "Ground Floor Frontage,Customer Parking,3-Phase Power,CCTV Ready",
                        13.0604, 80.2496, true, false, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                Property catOfficeBuy = buildProperty(
                        owner2,
                        categoryRepo.findByNameIgnoreCase("Office Spaces").orElse(null),
                        "Tidel Park Corridor Ownership Office Suite",
                        "Grade-A commercial office space for outright purchase in Taramani IT corridor with boardroom, cafeteria, and metro access.",
                        PropertyType.OFFICE_SPACE, TransactionType.BUY, new BigDecimal("24000000"),
                        "19 Taramani Link Road", "Chennai", "Tamil Nadu", "600113",
                        0, 4, 4100.0,
                        "Grade-A Building,Conference Room,Metro Connectivity,24/7 Security,EV Charging",
                        12.9863, 80.2432, true, false, PropertyStatus.APPROVED,
                        List.of(
                                "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80"
                        )
                );

                // --- Additional Apartments (to reach 6+ approved) ---
                Property apt3 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Apartments").orElse(null),
                        "Besant Nagar Sea-Breeze 3BHK Flat",
                        "Airy 3BHK residence 500m from Elliot's Beach with modular kitchen, lift, and covered parking.",
                        PropertyType.APARTMENT, TransactionType.BUY, new BigDecimal("12800000"),
                        "12 4th Main Road, Besant Nagar", "Chennai", "Tamil Nadu", "600090",
                        3, 3, 1720.0, "Near Beach,Covered Parking,Lift,Power Backup,24/7 Security",
                        13.0002, 80.2668, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80"));
                Property apt4 = buildProperty(owner2, categoryRepo.findByNameIgnoreCase("Apartments").orElse(null),
                        "OMR Navallur Tech-Park 2BHK Rental",
                        "Semi-furnished 2BHK apartment in a gated community near Siruseri SIPCOT with gym and clubhouse.",
                        PropertyType.APARTMENT, TransactionType.RENT, new BigDecimal("28000"),
                        "Tower B, Hiranandani Road, Navallur", "Chennai", "Tamil Nadu", "600130",
                        2, 2, 1180.0, "Club House,Swimming Pool,Gym,Security,Kids Play Area",
                        12.8458, 80.2266, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80"));
                Property apt5 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Apartments").orElse(null),
                        "Mylapore Heritage Courtyard 3BHK",
                        "Classic luxury apartment near Kapaleeshwarar Temple featuring teak doors, balconies, and solar water heater.",
                        PropertyType.APARTMENT, TransactionType.BUY, new BigDecimal("16200000"),
                        "44 Luz Church Road, Mylapore", "Chennai", "Tamil Nadu", "600004",
                        3, 3, 1890.0, "Vaastu Compliant,Solar Water Heater,Covered Parking,Lift",
                        13.0368, 80.2676, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80"));
                Property apt6 = buildProperty(owner2, categoryRepo.findByNameIgnoreCase("Apartments").orElse(null),
                        "Kilpauk Executive 2BHK Service Flat",
                        "Fully furnished corporate rental apartment close to Kilpauk Metro and hospitals.",
                        PropertyType.APARTMENT, TransactionType.RENT, new BigDecimal("35000"),
                        "18 Poonamallee High Road, Kilpauk", "Chennai", "Tamil Nadu", "600010",
                        2, 2, 1250.0, "Fully Furnished,AC,Metro Access,Power Backup",
                        13.0818, 80.2406, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80"));

                // --- Additional Houses (to reach 6+ approved) ---
                Property house3 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Houses").orElse(null),
                        "Madipakkam Duplex Independent House",
                        "Brand-new 3BHK duplex house with car porch, borewell water, and modular kitchen near Velachery MRTS.",
                        PropertyType.HOUSE, TransactionType.BUY, new BigDecimal("9800000"),
                        "9 Ram Nagar South, Madipakkam", "Chennai", "Tamil Nadu", "600091",
                        3, 3, 2050.0, "Duplex,Covered Car Porch,Borewell,Rainwater Harvesting",
                        12.9647, 80.1961, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80"));
                Property house4 = buildProperty(owner2, categoryRepo.findByNameIgnoreCase("Houses").orElse(null),
                        "Porur Lakeview 4BHK Family Residence",
                        "Spacious two-floor independent family house with backyard garden and inverter backup.",
                        PropertyType.HOUSE, TransactionType.BUY, new BigDecimal("13500000"),
                        "31 Lakshmi Nagar, Porur", "Chennai", "Tamil Nadu", "600116",
                        4, 4, 2750.0, "Garden,Two-Car Parking,Terrace,Vaastu Compliant",
                        13.0358, 80.1582, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80"));
                Property house5 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Houses").orElse(null),
                        "Chromepet Quiet Lane 2BHK Rental House",
                        "Well-maintained independent ground-floor house ideal for families near GST Road and MIT.",
                        PropertyType.HOUSE, TransactionType.RENT, new BigDecimal("22000"),
                        "16 Radha Nagar Main Road, Chromepet", "Chennai", "Tamil Nadu", "600044",
                        2, 2, 1320.0, "Independent Gate,24hr Water,Bike & Car Parking",
                        12.9516, 80.1462, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80"));
                Property house6 = buildProperty(owner2, categoryRepo.findByNameIgnoreCase("Houses").orElse(null),
                        "Mogappair West Courtyard Home",
                        "Modern 3BHK independent house with granite flooring and quick access to Ambattur IT corridor.",
                        PropertyType.HOUSE, TransactionType.BUY, new BigDecimal("11400000"),
                        "52 3rd Block, Mogappair West", "Chennai", "Tamil Nadu", "600037",
                        3, 3, 2240.0, "Granite Flooring,Terrace,Covered Parking,Metro Nearby",
                        13.0837, 80.1750, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"));

                // --- Additional Villas (to reach 6+ approved) ---
                Property villa4 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Villas").orElse(null),
                        "ECR Akkarai Beachfront Pool Villa",
                        "Ultra-luxury 5BHK beach villa with private swimming pool, tropical deck, and home cinema.",
                        PropertyType.VILLA, TransactionType.BUY, new BigDecimal("42000000"),
                        "5 Beachfront Enclave, Akkarai, ECR", "Chennai", "Tamil Nadu", "600119",
                        5, 6, 5200.0, "Private Pool,Beach Access,Home Theater,Smart Home,Lawn",
                        12.8992, 80.2498, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80"));
                Property villa5 = buildProperty(owner2, categoryRepo.findByNameIgnoreCase("Villas").orElse(null),
                        "OMR Padur Gated Community Villa",
                        "Contemporary 4BHK villa for rent in a resort-style gated enclave with clubhouse and jogging track.",
                        PropertyType.VILLA, TransactionType.RENT, new BigDecimal("72000"),
                        "Villa 24, Emerald Greens, Padur, OMR", "Chennai", "Tamil Nadu", "603103",
                        4, 4, 3100.0, "Clubhouse,24/7 Security,Private Lawn,AC,Covered Parking",
                        12.8012, 80.2238, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"));
                Property villa6 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Villas").orElse(null),
                        "Boat Club Road Heritage Luxury Villa",
                        "Prestigious bungalow-style villa in central Chennai featuring landscaped gardens and staff quarters.",
                        PropertyType.VILLA, TransactionType.BUY, new BigDecimal("68000000"),
                        "7 Boat Club Avenue, R.A. Puram", "Chennai", "Tamil Nadu", "600028",
                        5, 5, 5800.0, "Landscaped Garden,Staff Quarters,3-Car Garage,Generator Backup",
                        13.0213, 80.2535, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"));

                // --- Additional Residential Land (to reach 6+ approved) ---
                Property land6 = buildProperty(owner2, categoryRepo.findByNameIgnoreCase("Residential Land").orElse(null),
                        "Siruseri SIPCOT Corner Residential Plot",
                        "DTCP approved corner plot 800m from Siruseri IT Park with 30ft concrete road and underground cabling.",
                        PropertyType.RESIDENTIAL_LAND, TransactionType.BUY, new BigDecimal("4900000"),
                        "Plot 61, Green Meadows, Siruseri", "Chennai", "Tamil Nadu", "603103",
                        0, 0, 2400.0, "DTCP Approved,Corner Plot,30ft Road,EB Ready",
                        12.8260, 80.2198, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80"));
                Property land7 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Residential Land").orElse(null),
                        "Pallavaram Hill-View Patta Land Parcel",
                        "Clear-title residential plot close to Chennai Airport and GST Road, ideal for villa or duplex build.",
                        PropertyType.RESIDENTIAL_LAND, TransactionType.BUY, new BigDecimal("6400000"),
                        "Plot 11, Zamin Pallavaram", "Chennai", "Tamil Nadu", "600043",
                        0, 0, 2600.0, "CMDA Approved,Airport Nearby,Clear Patta,Sweet Water",
                        12.9675, 80.1491, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1513584684374-8bab748fbf90?auto=format&fit=crop&w=1200&q=80"));

                // --- Additional Commercial Buildings (to reach 6+ approved) ---
                Property comm3 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Commercial Buildings").orElse(null),
                        "OMR Perungudi IT Commercial Complex",
                        "Five-story glass commercial building for outright sale with 40-car stilt/basement parking and STP.",
                        PropertyType.COMMERCIAL_BUILDING, TransactionType.BUY, new BigDecimal("85000000"),
                        "205 Rajiv Gandhi Salai, Perungudi", "Chennai", "Tamil Nadu", "600096",
                        0, 12, 18500.0, "40-Car Parking,100% DG Backup,Dual Lifts,Fire NOC",
                        12.9654, 80.2461, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80"));
                Property comm4 = buildProperty(owner2, categoryRepo.findByNameIgnoreCase("Commercial Buildings").orElse(null),
                        "Anna Salai Corporate Business Center",
                        "Full commercial building available for corporate lease near Thousand Lights Metro Station.",
                        PropertyType.COMMERCIAL_BUILDING, TransactionType.RENT, new BigDecimal("480000"),
                        "745 Anna Salai (Mount Road)", "Chennai", "Tamil Nadu", "600002",
                        0, 10, 12800.0, "Metro Station 200m,Central AC,Passenger Lift,Reception",
                        13.0609, 80.2562, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80"));
                Property comm5 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Commercial Buildings").orElse(null),
                        "Ambattur Industrial & Logistics Hub",
                        "Three-story commercial-cum-warehouse building with heavy-vehicle loading bay and 150 kVA power.",
                        PropertyType.COMMERCIAL_BUILDING, TransactionType.BUY, new BigDecimal("52000000"),
                        "Plot C-14, Ambattur Industrial Estate", "Chennai", "Tamil Nadu", "600058",
                        0, 8, 16000.0, "Loading Dock,150kVA Power,Freight Lift,CCTV",
                        13.0982, 80.1612, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80"));
                Property comm6 = buildProperty(owner2, categoryRepo.findByNameIgnoreCase("Commercial Buildings").orElse(null),
                        "Adyar Landmark Commercial Annex",
                        "Boutique three-level commercial building for rent, ideal for diagnostic center, bank, or academy.",
                        PropertyType.COMMERCIAL_BUILDING, TransactionType.RENT, new BigDecimal("310000"),
                        "88 Sardar Patel Road, Adyar", "Chennai", "Tamil Nadu", "600020",
                        0, 6, 8200.0, "Main Road Frontage,Lift,Backup Power,Parking",
                        13.0068, 80.2518, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80"));

                // --- Additional Shops (to reach 6+ approved) ---
                Property shop3 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Shops").orElse(null),
                        "T. Nagar Pondy Bazaar Corner Showroom",
                        "Prime retail shop for rent in Chennai's busiest shopping district with wide glass display.",
                        PropertyType.SHOP, TransactionType.RENT, new BigDecimal("95000"),
                        "33 Sir Thyagaraya Road, T. Nagar", "Chennai", "Tamil Nadu", "600017",
                        0, 1, 1150.0, "High Footfall,Glass Frontage,AC Installed,Storage Loft",
                        13.0405, 80.2337, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80"));
                Property shop4 = buildProperty(owner2, categoryRepo.findByNameIgnoreCase("Shops").orElse(null),
                        "Anna Nagar 2nd Avenue Brand Retail Unit",
                        "Ground-floor commercial shop for sale with assured rental yield and visitor parking.",
                        PropertyType.SHOP, TransactionType.BUY, new BigDecimal("14200000"),
                        "118 2nd Avenue, Anna Nagar", "Chennai", "Tamil Nadu", "600040",
                        0, 1, 1300.0, "Main Avenue Frontage,3-Phase EB,Parking,Washroom",
                        13.0846, 80.2179, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1200&q=80"));
                Property shop5 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Shops").orElse(null),
                        "Velachery 100-Feet Road Cafe & Retail Space",
                        "Street-facing retail shop for rent suitable for cafe, pharmacy, or electronics showroom.",
                        PropertyType.SHOP, TransactionType.RENT, new BigDecimal("62000"),
                        "210 100 Feet Bypass Road, Velachery", "Chennai", "Tamil Nadu", "600042",
                        0, 2, 1550.0, "Water & Exhaust Provision,Parking,Corner Visibility",
                        12.9784, 80.2209, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=1200&q=80"));
                Property shop6 = buildProperty(owner2, categoryRepo.findByNameIgnoreCase("Shops").orElse(null),
                        "OMR Thoraipakkam IT Hub Retail Shop",
                        "Modern retail store unit for sale inside commercial arcade serving 25,000+ IT professionals.",
                        PropertyType.SHOP, TransactionType.BUY, new BigDecimal("9600000"),
                        "Shop G-04, OMR Plaza, Thoraipakkam", "Chennai", "Tamil Nadu", "600097",
                        0, 1, 980.0, "Security,Visitor Parking,Food-Grade Exhaust,Backup Power",
                        12.9389, 80.2335, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&w=1200&q=80"));

                // --- Additional Office Spaces (to reach 6+ approved) ---
                Property off4 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Office Spaces").orElse(null),
                        "Nungambakkam Boutique Executive Office",
                        "Plug-and-play 25-seater corporate office for rent with MD cabin, pantry, and boardroom.",
                        PropertyType.OFFICE_SPACE, TransactionType.RENT, new BigDecimal("115000"),
                        "42 Khader Nawaz Khan Road, Nungambakkam", "Chennai", "Tamil Nadu", "600006",
                        0, 2, 2200.0, "Plug & Play,MD Cabin,Boardroom,Fiber Internet,Parking",
                        13.0616, 80.2518, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80"));
                Property off5 = buildProperty(owner2, categoryRepo.findByNameIgnoreCase("Office Spaces").orElse(null),
                        "DLF Porur IT SEZ Floor Plate",
                        "Large warm-shell office floor for lease in Porur IT corridor with biometric access and cafeteria.",
                        PropertyType.OFFICE_SPACE, TransactionType.RENT, new BigDecimal("260000"),
                        "Block 4, Mount Poonamallee Road, Porur", "Chennai", "Tamil Nadu", "600089",
                        0, 5, 6200.0, "IT Park,Biometric Access,Cafeteria,Central Chiller AC",
                        13.0285, 80.1745, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1497215842964-222b430dc094?auto=format&fit=crop&w=1200&q=80"));
                Property off6 = buildProperty(owner1, categoryRepo.findByNameIgnoreCase("Office Spaces").orElse(null),
                        "Alwarpet Freehold Corporate Office Suite",
                        "Self-contained luxury office suite for sale in Alwarpet with 4 cabins, reception, and 3 car parks.",
                        PropertyType.OFFICE_SPACE, TransactionType.BUY, new BigDecimal("21500000"),
                        "15 TTK Road, Alwarpet", "Chennai", "Tamil Nadu", "600018",
                        0, 3, 2900.0, "Freehold Title,4 Cabins,Reception,3 Car Parks,Lift",
                        13.0338, 80.2544, true, false, PropertyStatus.APPROVED,
                        List.of("https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80"));

                List<Property> savedProps = propertyRepo.saveAll(List.of(
                        p1, p2, p3, p4, p5, p6, p7, p8,
                        ch1, ch2, ch3, ch4, ch5, ch6,
                        catAptBuy, catHouseRent, catLandRent, catCommRent, catShopBuy, catOfficeBuy,
                        apt3, apt4, apt5, apt6,
                        house3, house4, house5, house6,
                        villa4, villa5, villa6,
                        land6, land7,
                        comm3, comm4, comm5, comm6,
                        shop3, shop4, shop5, shop6,
                        off4, off5, off6
                ));

                Enquiry e1 = new Enquiry();
                e1.setProperty(savedProps.get(0));
                e1.setBuyer(buyer1);
                e1.setName(buyer1.getFullName());
                e1.setEmail(buyer1.getEmail());
                e1.setPhone(buyer1.getPhone());
                e1.setMessage("Hello, is the Marina Bay Villa available for a private walkthrough this weekend?");
                e1.setStatus(EnquiryStatus.NEW);
                enquiryRepo.save(e1);

                Appointment a1 = new Appointment();
                a1.setProperty(savedProps.get(2));
                a1.setBuyer(buyer1);
                a1.setAppointmentDate(LocalDate.now().plusDays(3));
                a1.setAppointmentTime(LocalTime.of(11, 0));
                a1.setNotes("Interested in checking the backyard and solar system details.");
                a1.setStatus(AppointmentStatus.PENDING);
                appointmentRepo.save(a1);
            }
        };
    }

    private Property buildProperty(
            User owner,
            PropertyCategory category,
            String title,
            String description,
            PropertyType type,
            TransactionType txType,
            BigDecimal price,
            String address,
            String city,
            String state,
            String pinCode,
            int bedrooms,
            int bathrooms,
            double areaSqft,
            String amenities,
            double lat,
            double lng,
            boolean available,
            boolean featured,
            PropertyStatus status,
            List<String> imageUrls) {
        Property p = new Property();
        p.setOwner(owner);
        p.setCategory(category);
        p.setTitle(title);
        p.setDescription(description);
        p.setPropertyType(type);
        p.setTransactionType(txType);
        p.setPrice(price);
        p.setAddress(address);
        p.setCity(city);
        p.setState(state);
        p.setPinCode(pinCode);
        p.setBedrooms(bedrooms);
        p.setBathrooms(bathrooms);
        p.setAreaSqft(areaSqft);
        p.setAmenities(amenities);
        p.setLatitude(lat);
        p.setLongitude(lng);
        p.setAvailable(available);
        p.setFeatured(featured);
        p.setStatus(status);
        int order = 0;
        for (String url : imageUrls) {
            p.getImages().add(new PropertyImage(p, url, order++));
        }
        return p;
    }
}

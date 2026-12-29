const admin = require('firebase-admin');

require('./firebase')();
const db = admin.firestore();

// --- The Complete Crop Database for India (with INR prices and more variety including fruits) ---
const cropData = require('./crop-data');

// --- The Seeding Function ---
const seedDatabase = async () => {
    console.log('Starting to seed the database with comprehensive INR prices...');
    const cropsCollection = db.collection('crops');

    // Flatten the object of arrays into a single array of crop objects
    const allCrops = Object.values(cropData).flat();

    for (const crop of allCrops) {
        try {
            // Check if a crop with the same name and state already exists to avoid duplicates.
            const query = await cropsCollection.where('name', '==', crop.name).where('state', '==', crop.state).get();
            if (query.empty) {
                await cropsCollection.add(crop);
                console.log(`Added crop: ${crop.name} for state: ${crop.state}`);
            } else {
                // If it exists, update it with the new price (and other details)
                const docId = query.docs[0].id;
                await cropsCollection.doc(docId).update(crop);
                console.log(`Updated crop: ${crop.name} for state: ${crop.state}`);
            }
        } catch (error) {
            console.error(`Could not process crop ${crop.name}:`, error);
        }
    }
    console.log('Database seeding finished!');
};

// Run the function
seedDatabase();


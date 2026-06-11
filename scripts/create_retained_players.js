const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createRetainedPlayers() {
    try {
        const season = await prisma.season.findFirst({ where: { status: 'ACTIVE' } });
        if (!season) {
            console.log('No active season found.');
            return;
        }

        // Get teams
        const csk = await prisma.team.findFirst({ where: { name: 'Chennai Super Kings', seasonId: season.id } });
        const mi = await prisma.team.findFirst({ where: { name: 'Mumbai Indians', seasonId: season.id } });
        const rcb = await prisma.team.findFirst({ where: { name: 'Royal Challengers Bengaluru', seasonId: season.id } });

        if (!csk || !mi || !rcb) {
            console.log('Teams not found. Please run populate_ipl.js first.');
            return;
        }

        // Create retained/pre-assigned players (not in auction pool)
        const retainedPlayers = [
            // CSK Retained
            { name: 'Ravindra Jadeja', category: 'ALL_ROUNDER', basePrice: 160, teamId: csk.id, team: 'CSK' },
            { name: 'Moeen Ali', category: 'ALL_ROUNDER', basePrice: 80, teamId: csk.id, team: 'CSK' },

            // MI Retained
            { name: 'Suryakumar Yadav', category: 'BATSMAN', basePrice: 160, teamId: mi.id, team: 'MI' },
            { name: 'Tilak Varma', category: 'BATSMAN', basePrice: 80, teamId: mi.id, team: 'MI' },

            // RCB Retained
            { name: 'Glenn Maxwell', category: 'ALL_ROUNDER', basePrice: 110, teamId: rcb.id, team: 'RCB' },
            { name: 'Faf du Plessis', category: 'BATSMAN', basePrice: 70, teamId: rcb.id, team: 'RCB' }
        ];

        console.log('Creating retained players (not in auction pool)...\n');

        for (const p of retainedPlayers) {
            const existing = await prisma.player.findFirst({
                where: { name: p.name, seasonId: season.id }
            });

            if (!existing) {
                await prisma.player.create({
                    data: {
                        name: p.name,
                        category: p.category,
                        basePrice: p.basePrice,
                        seasonId: season.id,
                        isInAuctionPool: false,  // NOT in auction pool
                        status: 'SOLD',
                        soldPrice: p.basePrice,
                        teamId: p.teamId
                    }
                });
                console.log(`✅ ${p.name} retained by ${p.team} (₹${p.basePrice}L)`);
            }
        }

        console.log('\n🎉 Retained players created successfully!');
        console.log('\nThese players:');
        console.log('- Are NOT in the auction pool');
        console.log('- Are directly assigned to their teams');
        console.log('- Will NOT appear in the auction room');
        console.log('- Can be viewed in each team\'s squad page');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

createRetainedPlayers();

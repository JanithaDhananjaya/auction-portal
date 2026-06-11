const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function populate() {
    try {
        const season = await prisma.season.findFirst({ where: { status: 'ACTIVE' } });
        if (!season) {
            console.log('No active season found. Please create and start one first from the UI.');
            return;
        }

        const iplTeams = [
            'Chennai Super Kings', 'Mumbai Indians', 'Royal Challengers Bengaluru',
            'Kolkata Knight Riders', 'Gujarat Titans', 'Lucknow Super Giants',
            'Rajasthan Royals', 'Delhi Capitals', 'Punjab Kings', 'Sunrisers Hyderabad'
        ];

        console.log('Creating Teams...');
        for (const name of iplTeams) {
            const existing = await prisma.team.findFirst({ where: { name, seasonId: season.id } });
            if (!existing) {
                await prisma.team.create({
                    data: {
                        name,
                        budget: 1000,
                        seasonId: season.id
                    }
                });
            }
        }

        const players = [
            { name: 'MS Dhoni', category: 'WICKET_KEEPER', basePrice: 200 },
            { name: 'Virat Kohli', category: 'BATSMAN', basePrice: 200 },
            { name: 'Rohit Sharma', category: 'BATSMAN', basePrice: 200 },
            { name: 'Jasprit Bumrah', category: 'BOWLER', basePrice: 200 },
            { name: 'Hardik Pandya', category: 'ALL_ROUNDER', basePrice: 200 },
            { name: 'Ravindra Jadeja', category: 'ALL_ROUNDER', basePrice: 200 },
            { name: 'Rashid Khan', category: 'BOWLER', basePrice: 200 },
            { name: 'Heinrich Klaasen', category: 'WICKET_KEEPER', basePrice: 200 },
            { name: 'Ruturaj Gaikwad', category: 'BATSMAN', basePrice: 150 },
            { name: 'Shubman Gill', category: 'BATSMAN', basePrice: 150 },
            { name: 'KL Rahul', category: 'BATSMAN', basePrice: 150 },
            { name: 'Shreyas Iyer', category: 'BATSMAN', basePrice: 150 },
            { name: 'Nicholas Pooran', category: 'WICKET_KEEPER', basePrice: 150 },
            { name: 'Sanju Samson', category: 'WICKET_KEEPER', basePrice: 150 },
            { name: 'Rishabh Pant', category: 'WICKET_KEEPER', basePrice: 150 },
            { name: 'Pat Cummins', category: 'BOWLER', basePrice: 200 },
            { name: 'Mitchell Starc', category: 'BOWLER', basePrice: 200 },
            { name: 'Travis Head', category: 'BATSMAN', basePrice: 150 },
            { name: 'Sunil Narine', category: 'ALL_ROUNDER', basePrice: 150 },
            { name: 'Andre Russell', category: 'ALL_ROUNDER', basePrice: 150 },
            { name: 'Rinku Singh', category: 'BATSMAN', basePrice: 100 },
            { name: 'Yashasvi Jaiswal', category: 'BATSMAN', basePrice: 150 },
            { name: 'Mohammed Siraj', category: 'BOWLER', basePrice: 150 },
            { name: 'Kuldeep Yadav', category: 'BOWLER', basePrice: 150 },
            { name: 'Axar Patel', category: 'ALL_ROUNDER', basePrice: 150 }
        ];

        console.log('Creating Players...');
        let pCount = 0;
        for (const p of players) {
            const existing = await prisma.player.findFirst({ where: { name: p.name, seasonId: season.id } });
            if (!existing) {
                await prisma.player.create({
                    data: {
                        ...p,
                        seasonId: season.id,
                        status: 'UNSOLD'
                    }
                });
                pCount++;
            }
        }

        console.log(`Successfully populated ${iplTeams.length} teams and ${pCount} new players.`);
    } catch (error) {
        console.error('Population failed:', error);
    } finally {
        await prisma.$disconnect();
    }
}

populate();

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

// Sample dates are relative to today so the demo data never goes stale
const daysFromToday = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

// Sample child is always 6 years and 4 months old
const sampleBirthDate = () => {
  const date = new Date()
  date.setFullYear(date.getFullYear() - 6, date.getMonth() - 4)
  return date
}

async function main() {
  const hashedPassword = await bcrypt.hash('NurKinDemo2026', 10)
  
  const parent = await prisma.user.upsert({
    where: { email: 'parent@example.com' },
    update: {},
    create: {
      email: 'parent@example.com',
      name: 'Alex Carter',
      password: hashedPassword,
      role: 'PARENT',
    },
  })

  // Caregiver demo account: sees only what the parent has shared (role decides the view, no migration needed)
  await prisma.user.upsert({
    where: { email: 'caregiver@example.com' },
    update: {},
    create: {
      email: 'caregiver@example.com',
      name: 'Sam',
      password: hashedPassword,
      role: 'CAREGIVER',
    },
  })

  const child = await prisma.child.create({
    data: {
      name: 'Mia Carter',
      birthDate: sampleBirthDate(),
      diagnoses: JSON.stringify(['Autism Spectrum Disorder', 'Speech Delay']),
      bloodType: 'O+',
      allergies: JSON.stringify(['Penicillin']),
      parentId: parent.id,
    },
  })

  await prisma.medication.createMany({
    data: [
      {
        name: 'Melatonin',
        dosage: '2mg',
        frequency: 'Bedtime',
        purpose: 'Sleep support',
        startDate: daysFromToday(-330),
        childId: child.id,
      },
    ],
  })

  await prisma.therapyGoal.createMany({
    data: [
      {
        area: 'Speech',
        description: 'Use 2-word phrases independently',
        currentLevel: 45,
        targetLevel: 80,
        childId: child.id,
      },
      {
        area: 'Social',
        description: 'Make eye contact during conversation',
        currentLevel: 40,
        targetLevel: 85,
        childId: child.id,
      },
      {
        area: 'Behavior',
        description: 'Sit calmly for 10 minutes',
        currentLevel: 50,
        targetLevel: 90,
        childId: child.id,
      },
    ],
  })

  console.log('Database seeded successfully')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
  
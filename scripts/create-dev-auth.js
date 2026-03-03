const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

async function main() {
  const prisma = new PrismaClient()
  try {
    // Use existing demo account if present, otherwise create it to host dev creds
    let account = await prisma.account.findFirst({ where: { name: 'Acme Corp' } })
    if (!account) {
      account = await prisma.account.create({
        data: {
          name: 'Acme Corp',
          apiKey: 'nfy_demo_key_acme_corp_12345',
        },
      })
      console.log('Created demo account Acme Corp')
    }

    const email = 'dev.signin@example.com'
    const password = 'DevSignIn!123'

    const existing = await prisma.authUser.findFirst({ where: { email } })
    if (existing) {
      console.log(`Auth user already exists: ${email}`)
      return
    }

    const hashed = await bcrypt.hash(password, 12)

    const user = await prisma.authUser.create({
      data: {
        name: 'Dev SignIn',
        email,
        password: hashed,
        accountId: account.id,
      },
    })

    console.log(`✅ Dev sign-in user created: ${user.email}`)
    console.log('Credentials (dev only):')
    console.log(`  Email: ${email}`)
    console.log(`  Password: ${password}`)
  } catch (e) {
    console.error('Failed to create dev auth user:', e && e.stack ? e.stack : e)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

main()
  .catch((e) => {
    console.error('Unexpected error:', e)
    process.exit(1)
  })

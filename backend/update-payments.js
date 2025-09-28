const prisma = require('./lib/prisma');

async function main() {
  const allPayments = await prisma.payment.findMany();
  const allServiceLogs = await prisma.serviceLog.findMany();

  const paymentsByUser = allPayments.reduce((acc, payment) => {
    if (!acc[payment.userId]) {
      acc[payment.userId] = [];
    }
    acc[payment.userId].push(payment);
    return acc;
  }, {});

  const serviceLogsByUser = allServiceLogs.reduce((acc, sl) => {
    if (!acc[sl.userId]) {
      acc[sl.userId] = [];
    }
    acc[sl.userId].push(sl);
    return acc;
  }, {});

  for (const userId in paymentsByUser) {
    const userPayments = paymentsByUser[userId].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    const userServiceLogs = serviceLogsByUser[userId].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    for (let i = 0; i < userPayments.length; i++) {
      const payment = userPayments[i];
      if (!payment.serviceLogId && userServiceLogs[i]) {
        await prisma.payment.update({
          where: { id: payment.id },
          data: { serviceLogId: userServiceLogs[i].id },
        });
        console.log(`Updated payment ${payment.id} with service log ${userServiceLogs[i].id}`);
      }
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
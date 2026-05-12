import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const funcs = await prisma.funcionario.findMany({ select: { matricula: true, nome: true } });
  console.log('--- Funcionários ---');
  console.dir(funcs);
  
  const veiculos = await prisma.veiculo.findMany({ 
    take: 5, 
    select: { id: true, placa: true, clienteId: true } 
  });
  console.log('--- Veículos ---');
  console.dir(veiculos);
}

main().catch(console.error).finally(() => prisma.$disconnect());

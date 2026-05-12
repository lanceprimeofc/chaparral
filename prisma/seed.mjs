import { PrismaClient } from '@prisma/client';
import bcryptjs from 'bcryptjs';
const { hashSync } = bcryptjs;

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create default users
  const users = [
    { nome: 'Administrador', login: 'admin', senha: hashSync('admin123', 10), perfil: 'admin' },
    { nome: 'Gerente', login: 'gerente', senha: hashSync('gerente123', 10), perfil: 'gerente' },
    { nome: 'Usuário', login: 'user', senha: hashSync('user123', 10), perfil: 'user', matricula: '062-1' },
  ];
  for (const u of users) {
    await prisma.usuario.upsert({
      where: { login: u.login },
      update: {},
      create: u,
    });
  }

  // Create "Não Informado" client
  await prisma.cliente.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, nome: 'Não Informado', telefone: null, cpfCnpj: null },
  });
  
  // Sincronizar a sequência de auto-increment do Postgres
  try {
    await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('clientes', 'id'), coalesce(max(id), 1), true) FROM clientes;`);
  } catch(e) { }

  // Create sample clients
  const clients = [
    { nome: 'Marcus Vinicius Alves Cerqueira', telefone: '+55 (75) 9 9108-7871', cpfCnpj: '37412143000110' },
    { nome: 'Viviane', telefone: '75991572225', cpfCnpj: '123123123' },
    { nome: 'Amanda', telefone: '+5575999999999', cpfCnpj: '101101101101' },
    { nome: 'Maria Clara Alves', telefone: '(75)99223-1192', cpfCnpj: '10190134518' },
  ];
  for (const c of clients) {
    await prisma.cliente.upsert({
      where: { cpfCnpj: c.cpfCnpj },
      update: {},
      create: c,
    });
  }

  // Sample funcionarios
  const funcionarios = [
    { matricula: '024-4', nome: 'Viviane de Almeida Alves', apelido: 'Viviane', cpf: '583985700', cargo: 'Gerente de Vendas', status: 'Ativo' },
    { matricula: '062-1', nome: 'Carlos Augusto Amorim dos Santos', apelido: 'Augusto', cpf: '02257949501', cargo: 'Lubrificador Automotivo', status: 'Ativo' },
    { matricula: '087-1', nome: 'Willian Gomes de Jesus', apelido: 'Willian', cpf: '06654833503', cargo: 'Lubrificador Automotivo', status: 'Ativo' },
    { matricula: '183-1', nome: 'Luiz Mario dos Santos Pereira', apelido: 'Luiz M.', cpf: '08399634590', cargo: 'Lubrificador Automotivo', status: 'Ativo' },
    { matricula: '205-4', nome: 'Laudelino Barbosa Bastos', apelido: 'Lynno', cpf: '02351271599', cargo: 'Assistente Administrativo', status: 'Ativo' },
    { matricula: '213-1', nome: 'Reginaldo de Jesus Costa', apelido: 'Reginaldo', cpf: '10557236509', cargo: 'Lubrificador Automotivo', status: 'Ativo' },
    { matricula: '220-3', nome: 'Antonio Carlos Gomes Alves Junior', apelido: 'Junior', cpf: '03639559509', cargo: 'Estoquista', status: 'Ativo' },
    { matricula: '249-2', nome: 'Anderson de Souza Lima', apelido: 'Anderson', cpf: '06017543520', cargo: 'Coordenador Geral', status: 'Ativo' },
    { matricula: '253-5', nome: 'Elizabeth Barbosa de Souza', apelido: 'Elizabeth', cpf: '05779684596', cargo: 'Coordenador Administrativo', status: 'Ativo' },
    { matricula: '255-2', nome: 'William Ribeiro Vitoria', apelido: 'William', cpf: '05091841547', cargo: 'Balconista', status: 'Ativo' },
  ];
  for (const f of funcionarios) {
    await prisma.funcionario.upsert({
      where: { matricula: f.matricula },
      update: {},
      create: f,
    });
  }

  // Sample products (top categories)
  const produtos = [
    { categoria: 'Filtro', descricao: 'Filtro TecFil PSL156 / VOX LB156 Lubrificante', varejo: 91.00, frota: 82.30, balcao: 91.40, atacado: 59.71 },
    { categoria: 'Filtro', descricao: 'Filtro TecFil ARS2868 / VOX HD2868 Ar', varejo: 39.00, frota: 37.30, balcao: 39.40, atacado: 26.04 },
    { categoria: 'Filtro', descricao: 'Filtro TecFil AP9834 / VOX HP9834 Ar', varejo: 106.00, frota: 100.70, balcao: 106.20, atacado: 73.03 },
    { categoria: 'Filtro', descricao: 'Filtro TecFil PSL47 / VOX LB47 Lubrificante', varejo: 27.00, frota: 24.20, balcao: 26.80, atacado: 17.52 },
    { categoria: 'Filtro', descricao: 'Filtro TecFil PSL900 / VOX LB900 Lubrificante', varejo: 39.00, frota: 35.60, balcao: 39.50, atacado: 25.80 },
    { categoria: 'Filtro', descricao: 'Filtro TecFil PSL325 / VOX LB325 Lubrificante', varejo: 45.00, frota: 41.50, balcao: 46.10, atacado: 30.11 },
    { categoria: 'Filtro', descricao: 'Filtro TecFil PSL123 / VOX LB123 Lubrificante', varejo: 43.00, frota: 38.80, balcao: 43.10, atacado: 28.17 },
    { categoria: 'Filtro', descricao: 'Filtro TecFil PSL560 / VOX LB560 Lubrificante', varejo: 18.00, frota: 16.50, balcao: 18.40, atacado: 12.20 },
    { categoria: 'oleo', descricao: 'Óleo Shell Rimula R3 Diesel 20 Lts 15W40 API CI-4', varejo: 616.00, frota: 616.00, balcao: 616.00, atacado: 554.44 },
    { categoria: 'oleo', descricao: 'Óleo Shell Rimula R3 Diesel 1 Lt 15W40 API CI-4', varejo: 40.00, frota: 37.80, balcao: 40.30, atacado: 29.77 },
    { categoria: 'oleo', descricao: 'Óleo Lubrax TRM4 Transmissão 1 Lt 80W API GL-4', varejo: 35.00, frota: 30.90, balcao: 32.90, atacado: 23.36 },
    { categoria: 'oleo', descricao: 'Óleo Castrol GTX Álcool/Gasolina/GNV 1 Lt 20W50 API SL', varejo: 33.00, frota: 31.50, balcao: 32.50, atacado: 24.56 },
    { categoria: 'oleo', descricao: 'Óleo Lubrax Essencial SL 1 Lt 20W50 API SL', varejo: 22.00, frota: 21.20, balcao: 21.90, atacado: 16.50 },
    { categoria: 'oleo', descricao: 'Óleo Lubrax Valora Flex 1 Lt 5W40 API SN', varejo: 40.00, frota: 37.90, balcao: 40.40, atacado: 29.87 },
    { categoria: 'oleo', descricao: 'Óleo Lubrax Tecno 1 Lt 10W40 API SN', varejo: 30.00, frota: 27.80, balcao: 29.60, atacado: 21.86 },
    { categoria: 'oleo', descricao: 'Óleo Mobil Super 2000 X3 1 Lt 10W40 API SP', varejo: 52.00, frota: 48.50, balcao: 51.70, atacado: 38.21 },
    { categoria: 'Graxa', descricao: 'Graxa Texaco Marfak MP2 Rolamento 500g NLGI 2', varejo: 35.00, frota: 32.40, balcao: 34.50, atacado: 25.49, promo: 25.00 },
    { categoria: 'Graxa', descricao: 'Graxa Texaco Marfak MP2 Rolamento 1 Kg NLGI 2', varejo: 55.00, frota: 52.00, balcao: 55.30, atacado: 40.89 },
    { categoria: 'Fluido de Freio', descricao: 'Bosch Fluido P/ Freio 500 ml DOT 3', varejo: 24.00, frota: 22.50, balcao: 24.00, atacado: 17.72 },
    { categoria: 'Fluido de Freio', descricao: 'Varga Fluido P/ Freio 500 ml DOT 4', varejo: 34.00, frota: 31.80, balcao: 33.80, atacado: 25.02 },
    { categoria: 'Aditivo', descricao: 'Aditivo Petronas Coolant 11 Radiadores 1 Lt', varejo: 46.00, frota: 43.00, balcao: 45.80, atacado: 33.87 },
    { categoria: 'Aditivo', descricao: 'Aditivo Radiex Bio Coolant R1882 Radiadores 1 lt', varejo: 56.00, frota: 49.90, balcao: 55.40, atacado: 37.56 },
    { categoria: 'Aditivo Motor', descricao: 'Aditivo Motor Bardahl B12 Lubrificante 500 ml', varejo: 70.00, frota: 63.30, balcao: 70.30, atacado: 47.68 },
    { categoria: 'Limpeza', descricao: 'Limpeza Grand Prix Cera Tradicional Pintura 200 g', varejo: 46.00, frota: 40.90, balcao: 45.40, atacado: 30.78 },
    { categoria: 'Limpeza', descricao: 'Limpeza Tecovel Silicone Extra Plásticos 100 ml', varejo: 15.00, frota: 13.80, balcao: 15.30, atacado: 10.38 },
    { categoria: 'Aromatizante', descricao: 'Tecovel SoftFresh Lavanda 100 ml', varejo: 17.00, frota: 15.00, balcao: 16.60, atacado: 11.26 },
    { categoria: 'Palheta', descricao: 'Palheta Dyna DY316 Para-Brisa', varejo: 60.00, frota: 62.70, balcao: 69.00, atacado: 52.00 },
    { categoria: 'Palheta', descricao: 'Palheta Dyna DY315 Para-Brisa', varejo: 65.00, frota: 56.60, balcao: 62.40, atacado: 47.00 },
    { categoria: 'Limpa Carter', descricao: 'Limpa Carter Wurth Flushing Lubrificante 500 ml', varejo: 64.00, frota: 57.60, balcao: 63.90, atacado: 43.34, promo: 45.00 },
    { categoria: 'Cola', descricao: 'Orbi Ved Cola de Silicone - Incolor 50 g', varejo: 7.00, frota: 5.90, balcao: 6.50, atacado: 4.44 },
    { categoria: 'Bateria', descricao: 'Moura Bateria M48FD Com Devolução', varejo: 587.00, frota: 587.30, balcao: 587.30, atacado: 529.46 },
    { categoria: 'Bateria', descricao: 'Moura Bateria M60GD Com Devolução', varejo: 655.00, frota: 655.30, balcao: 655.30, atacado: 590.74 },
    { categoria: 'Outros', descricao: 'Betilimp Solução de Bateria 1 Lt', varejo: 18.00, frota: 16.10, balcao: 17.90, atacado: 12.12 },
    { categoria: 'Outros', descricao: 'Água Destilada Radiadores/Bateria 1 Lt', varejo: 5.00, frota: 5.00, balcao: 5.50, atacado: 3.32 },
    { categoria: 'Vaselina', descricao: 'Lucheti Vaselina Sólida 18 Kg', varejo: 330.00, frota: 330.50, balcao: 342.30, atacado: 288.00 },
    { categoria: 'Revitalizador', descricao: 'Revitalizador Radiex Gel RP 50090 Plásticos 285 g', varejo: 38.00, frota: 33.90, balcao: 37.60, atacado: 25.53 },
  ];

  for (const p of produtos) {
    await prisma.produto.create({ data: p });
  }

  // Especificações de Veículos
  const especificacoes = [
    { montadora: 'Chevrolet', modeloRef: 'Onix', motorRef: '1.0 Flex', anoInicio: 2013, anoFim: 2019, viscosidade: '5W30', apiSpec: 'SN', litrosCarter: 3.5, filtroOleoRef: 'PSL156', filtroArRef: 'AP9834', filtroCombRef: 'GI04/7' },
    { montadora: 'Chevrolet', modeloRef: 'Onix Plus', motorRef: '1.0 Turbo', anoInicio: 2020, anoFim: null, viscosidade: '5W30 Dexos 1', apiSpec: 'SP', litrosCarter: 3.5, filtroOleoRef: 'PSL900', filtroArRef: 'FAP2020', filtroCombRef: 'GI04/7' },
    { montadora: 'Chevrolet', modeloRef: 'Prisma', motorRef: '1.4 Flex', anoInicio: 2013, anoFim: 2019, viscosidade: '5W30', apiSpec: 'SN', litrosCarter: 3.5, filtroOleoRef: 'PSL156', filtroArRef: 'AP9834', filtroCombRef: 'GI04/7' },
    { montadora: 'Chevrolet', modeloRef: 'Celta', motorRef: '1.0 VHC-E', anoInicio: 2009, anoFim: 2015, viscosidade: '5W30', apiSpec: 'SN', litrosCarter: 3.5, filtroOleoRef: 'PSL156', filtroArRef: 'AP9834', filtroCombRef: 'GI04/7' },
    { montadora: 'Chevrolet', modeloRef: 'S10', motorRef: '2.8 Turbo Diesel', anoInicio: 2013, anoFim: null, viscosidade: '5W30 Dexos 2', apiSpec: 'CJ-4', litrosCarter: 5.7, filtroOleoRef: 'PEL108', filtroArRef: 'ARS2868', filtroCombRef: 'PEC3022' },
    { montadora: 'Chevrolet', modeloRef: 'Tracker', motorRef: '1.2 Turbo', anoInicio: 2020, anoFim: null, viscosidade: '5W30 Dexos 1', apiSpec: 'SP', litrosCarter: 4.0, filtroOleoRef: 'PSL900', filtroArRef: 'FAP2020', filtroCombRef: 'GI04/7' },
    { montadora: 'Fiat', modeloRef: 'Strada', motorRef: '1.4 Fire', anoInicio: 2020, anoFim: null, viscosidade: '15W40', apiSpec: 'SN', litrosCarter: 2.7, filtroOleoRef: 'PSL55', filtroArRef: 'AP7640', filtroCombRef: 'GI04/7' },
    { montadora: 'Fiat', modeloRef: 'Toro', motorRef: '2.0 Diesel', anoInicio: 2016, anoFim: null, viscosidade: '5W30 ACEA C2', apiSpec: 'SN', litrosCarter: 4.8, filtroOleoRef: 'PEL110', filtroArRef: 'FAP160', filtroCombRef: 'PEC3040' },
    { montadora: 'Fiat', modeloRef: 'Argo', motorRef: '1.0 Firefly', anoInicio: 2017, anoFim: null, viscosidade: '0W20', apiSpec: 'SN', litrosCarter: 2.7, filtroOleoRef: 'PSL55', filtroArRef: 'AP7640', filtroCombRef: 'GI04/7' },
    { montadora: 'Fiat', modeloRef: 'Mobi', motorRef: '1.0 Fire', anoInicio: 2016, anoFim: null, viscosidade: '15W40 / 5W30', apiSpec: 'SN', litrosCarter: 2.7, filtroOleoRef: 'PSL55', filtroArRef: 'AP7640', filtroCombRef: 'GI04/7' },
    { montadora: 'Fiat', modeloRef: 'Palio', motorRef: '1.0 Fire', anoInicio: 2001, anoFim: 2017, viscosidade: '15W40', apiSpec: 'SL', litrosCarter: 2.7, filtroOleoRef: 'PSL55', filtroArRef: 'AP111', filtroCombRef: 'GI04/7' },
    { montadora: 'Fiat', modeloRef: 'Uno', motorRef: '1.0 Fire', anoInicio: 2010, anoFim: 2021, viscosidade: '15W40 / 5W30', apiSpec: 'SN', litrosCarter: 2.7, filtroOleoRef: 'PSL55', filtroArRef: 'AP111', filtroCombRef: 'GI04/7' },
    { montadora: 'Volkswagen', modeloRef: 'Gol', motorRef: '1.0 MPI / TEC', anoInicio: 2014, anoFim: 2023, viscosidade: '5W40', apiSpec: 'SN 502/505', litrosCarter: 3.3, filtroOleoRef: 'PSL560', filtroArRef: 'FAP400', filtroCombRef: 'GI04/7' },
    { montadora: 'Volkswagen', modeloRef: 'Polo', motorRef: '1.0 TSI', anoInicio: 2018, anoFim: null, viscosidade: '5W40', apiSpec: 'SN 502/505', litrosCarter: 4.0, filtroOleoRef: 'PSL560', filtroArRef: 'FAP400', filtroCombRef: 'GI04/7' },
    { montadora: 'Volkswagen', modeloRef: 'T-Cross', motorRef: '1.0 TSI', anoInicio: 2019, anoFim: null, viscosidade: '5W40', apiSpec: 'SN 502/505', litrosCarter: 4.0, filtroOleoRef: 'PSL560', filtroArRef: 'FAP400', filtroCombRef: 'GI04/7' },
    { montadora: 'Volkswagen', modeloRef: 'Nivus', motorRef: '1.0 TSI', anoInicio: 2020, anoFim: null, viscosidade: '5W40', apiSpec: 'SN 502/505', litrosCarter: 4.0, filtroOleoRef: 'PSL560', filtroArRef: 'FAP400', filtroCombRef: 'GI04/7' },
    { montadora: 'Volkswagen', modeloRef: 'Amarok', motorRef: '2.0 Diesel Bi-Turbo', anoInicio: 2010, anoFim: null, viscosidade: '5W30 507.00', apiSpec: 'C3', litrosCarter: 7.0, filtroOleoRef: 'PEL114', filtroArRef: 'AP9000', filtroCombRef: 'PEC3010' },
    { montadora: 'Volkswagen', modeloRef: 'Saveiro', motorRef: '1.6 MSI', anoInicio: 2014, anoFim: null, viscosidade: '5W40', apiSpec: 'SN 502/505', litrosCarter: 4.0, filtroOleoRef: 'PSL560', filtroArRef: 'FAP400', filtroCombRef: 'GI04/7' },
    { montadora: 'Hyundai', modeloRef: 'HB20', motorRef: '1.0 Kappa 12V', anoInicio: 2012, anoFim: null, viscosidade: '5W30', apiSpec: 'SN', litrosCarter: 2.9, filtroOleoRef: 'PSL165', filtroArRef: 'AP4321', filtroCombRef: 'GI04/7' },
    { montadora: 'Hyundai', modeloRef: 'Creta', motorRef: '1.6 Gamma', anoInicio: 2017, anoFim: 2021, viscosidade: '5W30', apiSpec: 'SN', litrosCarter: 3.6, filtroOleoRef: 'PSL165', filtroArRef: 'AP4322', filtroCombRef: 'GI04/7' },
    { montadora: 'Toyota', modeloRef: 'Corolla', motorRef: '2.0 Dual VVT-i', anoInicio: 2015, anoFim: 2019, viscosidade: '10W30 / 5W30', apiSpec: 'SN', litrosCarter: 4.2, filtroOleoRef: 'PSL123', filtroArRef: 'AP555', filtroCombRef: 'GI04/7' },
    { montadora: 'Toyota', modeloRef: 'Corolla', motorRef: '2.0 Dynamic Force', anoInicio: 2020, anoFim: null, viscosidade: '0W20', apiSpec: 'SP', litrosCarter: 4.2, filtroOleoRef: 'PEL120', filtroArRef: 'AP556', filtroCombRef: 'GI04/7' },
    { montadora: 'Toyota', modeloRef: 'Hilux', motorRef: '2.8 Diesel (1GD)', anoInicio: 2016, anoFim: null, viscosidade: '5W30 ACEA C2', apiSpec: 'SN', litrosCarter: 7.5, filtroOleoRef: 'PEL122', filtroArRef: 'ARS2868', filtroCombRef: 'PEC3015' },
    { montadora: 'Toyota', modeloRef: 'Yaris', motorRef: '1.5 Dual VVT-i', anoInicio: 2018, anoFim: null, viscosidade: '5W30 / 10W30', apiSpec: 'SN', litrosCarter: 3.3, filtroOleoRef: 'PSL123', filtroArRef: 'AP555', filtroCombRef: 'GI04/7' },
    { montadora: 'Honda', modeloRef: 'Civic', motorRef: '2.0 16v FlexOne', anoInicio: 2014, anoFim: 2021, viscosidade: '0W20', apiSpec: 'SN', litrosCarter: 3.7, filtroOleoRef: 'PSL55', filtroArRef: 'AP123', filtroCombRef: 'GI04/7' },
    { montadora: 'Honda', modeloRef: 'HR-V', motorRef: '1.8 16v Flex', anoInicio: 2015, anoFim: 2021, viscosidade: '0W20', apiSpec: 'SN', litrosCarter: 3.7, filtroOleoRef: 'PSL55', filtroArRef: 'AP123', filtroCombRef: 'GI04/7' },
    { montadora: 'Honda', modeloRef: 'Fit', motorRef: '1.5 16v Flex', anoInicio: 2015, anoFim: 2021, viscosidade: '0W20', apiSpec: 'SN', litrosCarter: 3.4, filtroOleoRef: 'PSL55', filtroArRef: 'AP122', filtroCombRef: 'GI04/7' },
    { montadora: 'Jeep', modeloRef: 'Renegade', motorRef: '1.8 E.torQ', anoInicio: 2015, anoFim: 2021, viscosidade: '5W30', apiSpec: 'SN', litrosCarter: 4.3, filtroOleoRef: 'PSL55', filtroArRef: 'AP333', filtroCombRef: 'GI04/7' },
    { montadora: 'Jeep', modeloRef: 'Compass', motorRef: '2.0 Diesel Multijet', anoInicio: 2016, anoFim: null, viscosidade: '5W30 ACEA C2', apiSpec: 'SN', litrosCarter: 4.8, filtroOleoRef: 'PEL110', filtroArRef: 'AP334', filtroCombRef: 'PEC3040' },
    { montadora: 'Jeep', modeloRef: 'Compass', motorRef: '1.3 Turbo Flex (T270)', anoInicio: 2022, anoFim: null, viscosidade: '0W30', apiSpec: 'SN', litrosCarter: 4.2, filtroOleoRef: 'PSL55', filtroArRef: 'AP334', filtroCombRef: 'GI04/7' },
    { montadora: 'Renault', modeloRef: 'Kwid', motorRef: '1.0 SCe 12V', anoInicio: 2017, anoFim: null, viscosidade: '10W40', apiSpec: 'SN', litrosCarter: 3.1, filtroOleoRef: 'PSL74', filtroArRef: 'AP7641', filtroCombRef: 'GI04/7' },
    { montadora: 'Renault', modeloRef: 'Sandero', motorRef: '1.0 SCe 12V', anoInicio: 2017, anoFim: null, viscosidade: '10W40', apiSpec: 'SN', litrosCarter: 3.1, filtroOleoRef: 'PSL74', filtroArRef: 'AP7641', filtroCombRef: 'GI04/7' },
    { montadora: 'Renault', modeloRef: 'Duster', motorRef: '1.6 SCe 16V', anoInicio: 2017, anoFim: null, viscosidade: '10W40', apiSpec: 'SN', litrosCarter: 4.1, filtroOleoRef: 'PSL74', filtroArRef: 'AP7642', filtroCombRef: 'GI04/7' },
    { montadora: 'Nissan', modeloRef: 'Kicks', motorRef: '1.6 16V Flex', anoInicio: 2016, anoFim: null, viscosidade: '5W30', apiSpec: 'SN', litrosCarter: 4.1, filtroOleoRef: 'PSL123', filtroArRef: 'AP666', filtroCombRef: 'GI04/7' },
    { montadora: 'Nissan', modeloRef: 'Versa', motorRef: '1.6 16V Flex', anoInicio: 2015, anoFim: 2020, viscosidade: '5W30', apiSpec: 'SN', litrosCarter: 4.1, filtroOleoRef: 'PSL123', filtroArRef: 'AP666', filtroCombRef: 'GI04/7' },
    { montadora: 'Nissan', modeloRef: 'Frontier', motorRef: '2.3 Bi-Turbo Diesel', anoInicio: 2017, anoFim: null, viscosidade: '5W30 DPF ACEA C4', apiSpec: 'SN', litrosCarter: 6.3, filtroOleoRef: 'PEL150', filtroArRef: 'AP667', filtroCombRef: 'PEC3050' },
    { montadora: 'Ford', modeloRef: 'Ka', motorRef: '1.0 12V Ti-VCT', anoInicio: 2014, anoFim: 2021, viscosidade: '5W20', apiSpec: 'SN', litrosCarter: 4.1, filtroOleoRef: 'PSL55', filtroArRef: 'AP111', filtroCombRef: 'GI04/7' },
    { montadora: 'Ford', modeloRef: 'Ranger', motorRef: '3.2 Duratorq Diesel', anoInicio: 2013, anoFim: 2023, viscosidade: '5W30', apiSpec: 'SN', litrosCarter: 9.8, filtroOleoRef: 'PEL160', filtroArRef: 'AP112', filtroCombRef: 'PEC3060' },
    { montadora: 'Peugeot', modeloRef: '208', motorRef: '1.6 16v Flex', anoInicio: 2013, anoFim: 2020, viscosidade: '10W40 / 5W30', apiSpec: 'SN', litrosCarter: 3.2, filtroOleoRef: 'PEL170', filtroArRef: 'AP222', filtroCombRef: 'GI04/7' },
    { montadora: 'Peugeot', modeloRef: '2008', motorRef: '1.6 THP', anoInicio: 2015, anoFim: null, viscosidade: '5W30', apiSpec: 'SN', litrosCarter: 4.25, filtroOleoRef: 'PEL170', filtroArRef: 'AP223', filtroCombRef: 'GI04/7' },
  ];

  for (const esp of especificacoes) {
    await prisma.especificacaoVeiculo.create({ data: esp });
  }

  console.log('✅ Seed complete!');
  console.log('');
  console.log('Credenciais de login:');
  console.log('  Admin:   admin / admin123');
  console.log('  Gerente: gerente / gerente123');
  console.log('  User:    user / user123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });

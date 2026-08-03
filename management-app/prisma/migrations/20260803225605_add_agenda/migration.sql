-- CreateTable
CREATE TABLE "Compromisso" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "titulo" TEXT NOT NULL,
    "dataHora" DATETIME NOT NULL,
    "duracaoMinutos" INTEGER NOT NULL DEFAULT 60,
    "local" TEXT,
    "notas" TEXT,
    "status" TEXT NOT NULL DEFAULT 'AGENDADO',
    "clienteId" TEXT,
    "pedidoId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Compromisso_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Compromisso_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "Pedido" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

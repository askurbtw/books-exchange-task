-- CreateTable
CREATE TABLE "ExchangeRequestBook" (
    "requestId" TEXT NOT NULL,
    "bookId" TEXT NOT NULL,

    CONSTRAINT "ExchangeRequestBook_pkey" PRIMARY KEY ("requestId","bookId")
);

-- CreateIndex
CREATE INDEX "ExchangeRequestBook_bookId_idx" ON "ExchangeRequestBook"("bookId");

-- AddForeignKey
ALTER TABLE "ExchangeRequestBook" ADD CONSTRAINT "ExchangeRequestBook_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "ExchangeRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExchangeRequestBook" ADD CONSTRAINT "ExchangeRequestBook_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE CASCADE ON UPDATE CASCADE;

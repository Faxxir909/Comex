/*
  Warnings:

  - Added the required column `csrfHash` to the `Session` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Session" ADD COLUMN     "csrfHash" TEXT NOT NULL;

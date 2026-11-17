import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1794950770337 implements MigrationInterface {
    name = 'InitialSchema1794950770337'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "tokens_type_enum" AS ENUM('access', 'refresh', 'initial_setup', 'email_confirmation', 'email_change', 'password_reset', 'two_fa')`);
        await queryRunner.query(`CREATE TABLE "tokens" ("id" SERIAL NOT NULL, "type" "tokens_type_enum" NOT NULL, "token_hash" text NOT NULL, "user_id" integer, "device_id" text, "session_id" uuid, "payload" jsonb, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "revoked_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_3001e89ada36263dabf1fb6210a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "tokens_revoked_at_idx" ON "tokens" ("revoked_at") `);
        await queryRunner.query(`CREATE INDEX "tokens_active_session_type_created_idx" ON "tokens" ("session_id", "type", "created_at") WHERE "revoked_at" IS NULL`);
        await queryRunner.query(`CREATE INDEX "tokens_active_user_type_created_idx" ON "tokens" ("user_id", "type", "created_at") WHERE "revoked_at" IS NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX "tokens_token_hash_uq" ON "tokens" ("token_hash") `);
        await queryRunner.query(`CREATE INDEX "tokens_session_id_idx" ON "tokens" ("session_id") `);
        await queryRunner.query(`CREATE INDEX "tokens_expires_at_idx" ON "tokens" ("expires_at") `);
        await queryRunner.query(`CREATE INDEX "tokens_type_idx" ON "tokens" ("type") `);
        await queryRunner.query(`CREATE INDEX "tokens_user_id_idx" ON "tokens" ("user_id") `);
        await queryRunner.query(`CREATE TYPE "profiles_role_enum" AS ENUM('user', 'admin')`);
        await queryRunner.query(`CREATE TABLE "profiles" ("id" SERIAL NOT NULL, "email" citext NOT NULL, "username" text, "password_hash" text NOT NULL, "role" "profiles_role_enum" NOT NULL DEFAULT 'user', "is_verified" boolean NOT NULL DEFAULT false, "deleted_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_8e520eb4da7dc01d0e190447c8e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "profiles_email_unique_active_idx" ON "profiles" ("email") WHERE "deleted_at" IS NULL`);
        await queryRunner.query(`CREATE TYPE "images_source_format_enum" AS ENUM('jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'tiff', 'bmp', 'svg', 'ico', 'heic', 'heif')`);
        await queryRunner.query(`CREATE TYPE "images_type_enum" AS ENUM('photo', 'illustration', 'vector')`);
        await queryRunner.query(`CREATE TYPE "images_orientation_enum" AS ENUM('landscape', 'portrait', 'square')`);
        await queryRunner.query(`CREATE TABLE "images" ("id" SERIAL NOT NULL, "hash" character(64) NOT NULL, "original_filename" text, "source_format" "images_source_format_enum" NOT NULL, "type" "images_type_enum" NOT NULL, "orientation" "images_orientation_enum" NOT NULL, "source_file_size" bigint NOT NULL, "width" integer NOT NULL, "height" integer NOT NULL, "captured_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_11841db41fa6b76f3c6f431ed37" UNIQUE ("hash"), CONSTRAINT "CHK_3269df7f34de780dfedbebdd6c" CHECK ("height" > 0), CONSTRAINT "CHK_e468d78fe51f9a5b1ac8d097cb" CHECK ("width" > 0), CONSTRAINT "PK_1fe148074c6a1a91b63cb9ee3c9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "images_created_at_idx" ON "images" ("created_at") `);
        await queryRunner.query(`CREATE INDEX "images_captured_at_idx" ON "images" ("captured_at") `);
        await queryRunner.query(`CREATE INDEX "images_orientation_idx" ON "images" ("orientation") `);
        await queryRunner.query(`CREATE INDEX "images_type_idx" ON "images" ("type") `);
        await queryRunner.query(`CREATE TABLE "tags" ("id" SERIAL NOT NULL, "name" citext NOT NULL, CONSTRAINT "PK_e7dc17249a1148a1970748eda99" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "tags_name_unique_idx" ON "tags" ("name") `);
        await queryRunner.query(`CREATE TABLE "image_tags" ("image_id" integer NOT NULL, "tag_id" integer NOT NULL, CONSTRAINT "PK_52b2ca85f45b13394028899a640" PRIMARY KEY ("image_id", "tag_id"))`);
        await queryRunner.query(`CREATE INDEX "image_tags_tag_id_idx" ON "image_tags" ("tag_id") `);
        await queryRunner.query(`CREATE INDEX "image_tags_image_id_idx" ON "image_tags" ("image_id") `);
        await queryRunner.query(`CREATE TABLE "carts" ("id" SERIAL NOT NULL, "user_id" integer, "session_id" text, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_b5f695a59f5ebb50af3c8160816" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "carts_session_id_idx" ON "carts" ("session_id") `);
        await queryRunner.query(`CREATE INDEX "carts_user_id_idx" ON "carts" ("user_id") `);
        await queryRunner.query(`CREATE TABLE "purchases" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "image_id" integer NOT NULL, "price" numeric(12,2) NOT NULL, "currency" character(3), "payment_id" text, "purchased_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_1d55032f37a34c6eceacbbca6b8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "purchases_user_image_unique_idx" ON "purchases" ("user_id", "image_id") `);
        await queryRunner.query(`CREATE INDEX "purchases_payment_id_idx" ON "purchases" ("payment_id") `);
        await queryRunner.query(`CREATE INDEX "purchases_purchased_at_idx" ON "purchases" ("purchased_at") `);
        await queryRunner.query(`CREATE INDEX "purchases_image_id_idx" ON "purchases" ("image_id") `);
        await queryRunner.query(`CREATE INDEX "purchases_user_id_idx" ON "purchases" ("user_id") `);
        await queryRunner.query(`CREATE TABLE "favorites" ("user_id" integer NOT NULL, "image_id" integer NOT NULL, "added_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_0bb9849a225141ea6cf0ccafb09" PRIMARY KEY ("user_id", "image_id"))`);
        await queryRunner.query(`CREATE INDEX "favorites_image_id_idx" ON "favorites" ("image_id") `);
        await queryRunner.query(`CREATE INDEX "favorites_user_id_idx" ON "favorites" ("user_id") `);
        await queryRunner.query(`CREATE TABLE "cart_items" ("cart_id" integer NOT NULL, "image_id" integer NOT NULL, "added_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_6429dc823053274d9a0235410de" PRIMARY KEY ("cart_id", "image_id"))`);
        await queryRunner.query(`CREATE INDEX "cart_items_image_id_idx" ON "cart_items" ("image_id") `);
        await queryRunner.query(`CREATE INDEX "cart_items_cart_id_idx" ON "cart_items" ("cart_id") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "cart_items_cart_id_idx"`);
        await queryRunner.query(`DROP INDEX "cart_items_image_id_idx"`);
        await queryRunner.query(`DROP TABLE "cart_items"`);
        await queryRunner.query(`DROP INDEX "favorites_user_id_idx"`);
        await queryRunner.query(`DROP INDEX "favorites_image_id_idx"`);
        await queryRunner.query(`DROP TABLE "favorites"`);
        await queryRunner.query(`DROP INDEX "purchases_user_id_idx"`);
        await queryRunner.query(`DROP INDEX "purchases_image_id_idx"`);
        await queryRunner.query(`DROP INDEX "purchases_purchased_at_idx"`);
        await queryRunner.query(`DROP INDEX "purchases_payment_id_idx"`);
        await queryRunner.query(`DROP INDEX "purchases_user_image_unique_idx"`);
        await queryRunner.query(`DROP TABLE "purchases"`);
        await queryRunner.query(`DROP INDEX "carts_user_id_idx"`);
        await queryRunner.query(`DROP INDEX "carts_session_id_idx"`);
        await queryRunner.query(`DROP TABLE "carts"`);
        await queryRunner.query(`DROP INDEX "image_tags_image_id_idx"`);
        await queryRunner.query(`DROP INDEX "image_tags_tag_id_idx"`);
        await queryRunner.query(`DROP TABLE "image_tags"`);
        await queryRunner.query(`DROP INDEX "tags_name_unique_idx"`);
        await queryRunner.query(`DROP TABLE "tags"`);
        await queryRunner.query(`DROP INDEX "images_type_idx"`);
        await queryRunner.query(`DROP INDEX "images_orientation_idx"`);
        await queryRunner.query(`DROP INDEX "images_captured_at_idx"`);
        await queryRunner.query(`DROP INDEX "images_created_at_idx"`);
        await queryRunner.query(`DROP TABLE "images"`);
        await queryRunner.query(`DROP TYPE "images_orientation_enum"`);
        await queryRunner.query(`DROP TYPE "images_type_enum"`);
        await queryRunner.query(`DROP TYPE "images_source_format_enum"`);
        await queryRunner.query(`DROP INDEX "profiles_email_unique_active_idx"`);
        await queryRunner.query(`DROP TABLE "profiles"`);
        await queryRunner.query(`DROP TYPE "profiles_role_enum"`);
        await queryRunner.query(`DROP INDEX "tokens_user_id_idx"`);
        await queryRunner.query(`DROP INDEX "tokens_type_idx"`);
        await queryRunner.query(`DROP INDEX "tokens_expires_at_idx"`);
        await queryRunner.query(`DROP INDEX "tokens_session_id_idx"`);
        await queryRunner.query(`DROP INDEX "tokens_token_hash_uq"`);
        await queryRunner.query(`DROP INDEX "tokens_active_user_type_created_idx"`);
        await queryRunner.query(`DROP INDEX "tokens_active_session_type_created_idx"`);
        await queryRunner.query(`DROP INDEX "tokens_revoked_at_idx"`);
        await queryRunner.query(`DROP TABLE "tokens"`);
        await queryRunner.query(`DROP TYPE "tokens_type_enum"`);
    }

}

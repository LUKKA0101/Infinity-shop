import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

import { Category } from "../category/category.entity";

@Entity({ name: "product" })
export class Product {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "name", length: 120, nullable: false, unique: true })
  name!: string;

  @Column({ name: "description", type: "text", nullable: false })
  description!: string;

  @Column("decimal", {
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  price!: number;

  @Column({ name: "stock", type: "int", nullable: false, default: 0 })
  stock!: number;

  @Column({ name: "image_url", type: "text", nullable: true })
  imageUrl?: string;

  @Column({ name: "active", default: true })
  active!: boolean;

  @Column({ name: "slug", length: 200, unique: true, nullable: false })
  slug!: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;

  @DeleteDateColumn({ name: "deleted_at" })
  deletedAt!: Date | null;

  @ManyToOne(() => Category, (category) => category.products, {
    nullable: true,
  })
  @JoinColumn({ name: "category_slug", referencedColumnName: "slug" })
  category!: Category | null;
}

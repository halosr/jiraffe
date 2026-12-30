import { Column, CreateDateColumn, Entity, PrimaryColumn, UpdateDateColumn } from "typeorm";

@Entity({ name: "stories" })
export class Story {
    @PrimaryColumn()
    id!: string;

    @Column()
    title!: string;

    @Column()
    description!: string;

    // pg returns bigint columns as strings, so convert them back to numbers
    @Column({
        name: "room_id",
        type: "bigint",
        nullable: true,
        transformer: {
            to: (value: number | null) => value,
            from: (value: string | null) => (value === null ? null : Number(value)),
        },
    })
    roomId!: number | null;

    @Column({ type: "integer", nullable: true })
    estimate!: number | null;

    @Column()
    status!: string;

    @Column({name: 'created_by'})
    createdBy!: string;

    @CreateDateColumn({ name: "created_at" })
    createdAt!: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt!: Date;
}

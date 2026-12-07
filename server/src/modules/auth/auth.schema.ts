import {email, z} from "zod"

export const signupSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(50, "Name is too long"),
    email: z.string().trim().toLowerCase().pipe(z.email("Enter valid email")),
    password: z.string().min(8, "Password must be at least 8 characters")
            .max(64, "password is too long").regex(/[A-Za-z]/, "Password must contain letter")
            .regex(/[0-9]/, "Password must contain letter"),
    });


export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().pipe(z.email("Enter valid email")),
    password: z.string().min(8, "Password must be 8 character")
        .max(64, "Password must is too long").regex(/[A-Za-z]/, "Password must contain letter")
        .regex(/[0-9]/, "Password must contain letter"),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof signupSchema>;
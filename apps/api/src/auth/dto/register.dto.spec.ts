import { registerSchema} from './register.dto.js';

describe('registerSchema',() => {

    const valid = {
        email: 'test@example.com',
        name: 'Bob',
        password: 'supersecurepassword123',
        organizationName: 'My Organization'
    };

    it('accept a valid payload', () => {
        // safeParse should succeed for a valid payload
        // safeParse should return an object with success: true and the parsed data
        const result = registerSchema.safeParse(valid);
        expect(result.success).toBe(true);
    });

    it('reject an invalid email', () =>{
        const result = registerSchema.safeParse({ ...valid, email: 'not email' });
        expect(result.success).toBe(false);
    });

    it("normalize email (space and uppercase)", () => {
        const result = registerSchema.safeParse({ ...valid, email: ' Test@Example.COM ' });
        expect(result.success).toBe(true);
        expect(result.data?.email).toBe('test@example.com');
    });

    it("reject password that is too short", () => {
        const result = registerSchema.safeParse({ ...valid, password: 'a'.repeat(14) });
        expect(result.success).toBe(false);
    });

    it("accept a password that is the minimum length", () => {
        const result = registerSchema.safeParse({ ...valid, password: 'a'.repeat(15) });
        expect(result.success).toBe(true);
    });

    it("reject password that is too long", () => {
        const result = registerSchema.safeParse({ ...valid, password: 'a'.repeat(129) });
        expect(result.success).toBe(false);
    });
    
    it("accept a password that is the maximum length", () => {
        const result = registerSchema.safeParse({ ...valid, password: 'a'.repeat(128) });
        expect(result.success).toBe(true);
    });

    it("reject only whitespace in name", () => {
        const result = registerSchema.safeParse({ ...valid, name: '   ' });
        expect(result.success).toBe(false);
    });

    it('reject a payload without organizationName', () => {
        const { organizationName: _organisationName, ...withoutOrg} = valid;
        const result = registerSchema.safeParse(withoutOrg);
        expect(result.success).toBe(false);
    });
    
    // avoid mass assignment by stripping unknown fields like role
    it('strip unknown fields like role (mass assignment)', () => {
        const result = registerSchema.safeParse({ ...valid, role: 'ADMIN' });
        expect(result.success).toBe(true);
        expect(result.data).not.toHaveProperty('role');
    });
});

import emailjs from '@emailjs/nodejs';

const requiredVariables = [
    'EMAILJS_SERVICE_ID',
    'EMAILJS_TEMPLATE_ID',
    'EMAILJS_PUBLIC_KEY',
    'EMAILJS_PRIVATE_KEY'
];

export async function sendVerificationEmail({ email, name, code }) {
    const missing = requiredVariables.filter(
        (variable) => !process.env[variable]
    );

    if (missing.length > 0) {
        throw new Error(
            `Faltan variables de EmailJS: ${missing.join(', ')}`
        );
    }

    return emailjs.send(
        process.env.EMAILJS_SERVICE_ID,
        process.env.EMAILJS_TEMPLATE_ID,
        {
            to_email: email,
            name,
            verification_code: code
        },
        {
            publicKey: process.env.EMAILJS_PUBLIC_KEY,
            privateKey: process.env.EMAILJS_PRIVATE_KEY
        }
    );
}
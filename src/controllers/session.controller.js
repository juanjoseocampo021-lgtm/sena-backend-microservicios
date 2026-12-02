export function getCurrentSession(req, res) {
    return res.status(200).json({
        status: 'OK',
        message: 'Token válido. Acceso autorizado.',
        user: req.user
    });
}
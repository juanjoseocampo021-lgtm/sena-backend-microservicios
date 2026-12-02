import { asyncHandler } from '../utils/errors.js';
import { getAccountProfile } from '../services/auth.service.js';

export const getProfile = asyncHandler(async (req, res) => {
  const account = await getAccountProfile(req.user.id);

  return res.status(200).json({
    status: 'OK',
    account
  });
});

import jwt from 'jsonwebtoken';

export function verifyToken(request) {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  try {
    const token = authHeader.substring(7);
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your-secret-key'
    );
    return payload;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

export function unauthorizedResponse() {
  return Response.json(
    { error: 'Hitelesítés szükséges' },
    { status: 401 }
  );
}

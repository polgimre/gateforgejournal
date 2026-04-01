export async function POST(request) {
  // A kliens oldali logout: egyszerűen törlödjön a token
  return Response.json({ message: 'Kijelentkezve' });
}

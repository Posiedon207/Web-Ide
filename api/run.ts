const JDOODLE_CLIENT_ID = process.env.JDOODLE_CLIENT_ID;
const JDOODLE_CLIENT_SECRET = process.env.JDOODLE_CLIENT_SECRET;

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { code, language } = req.body;

  if (!code) {
    return res.status(400).json({ error: 'Code content is required' });
  }

  // If JDoodle credentials are not set, return a descriptive error instructing how to set them up
  if (!JDOODLE_CLIENT_ID || !JDOODLE_CLIENT_SECRET) {
    return res.status(400).json({
      error: 'Credentials missing',
      message: 'To execute code, please set JDOODLE_CLIENT_ID and JDOODLE_CLIENT_SECRET in your Vercel environment variables. You can get free credentials instantly from jdoodle.com/compiler-api.'
    });
  }

  // Map language to JDoodle specifications
  let jdLanguage = 'java';
  let versionIndex = '4'; // Default to JDK 17

  if (language === 'python' || language === 'py') {
    jdLanguage = 'python3';
    versionIndex = '4'; // Python 3.10
  } else if (language === 'javascript' || language === 'js') {
    jdLanguage = 'nodejs';
    versionIndex = '4'; // Node.js 17.1.0
  } else if (language === 'cpp' || language === 'c++') {
    jdLanguage = 'cpp17';
    versionIndex = '0'; // C++ 17 GCC 11.1.0
  }

  try {
    const response = await fetch('https://api.jdoodle.com/v1/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        clientId: JDOODLE_CLIENT_ID,
        clientSecret: JDOODLE_CLIENT_SECRET,
        script: code,
        language: jdLanguage,
        versionIndex: versionIndex
      })
    });

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error: any) {
    console.error('JDoodle Execution Error:', error);
    return res.status(500).json({ error: 'Execution failed', details: error.message });
  }
}

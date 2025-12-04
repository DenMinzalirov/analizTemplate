import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, company, phone, message } = req.body;

    // Валидация
    if (!name || !email || !company || !message) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields' 
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid email format' 
      });
    }

    // Отправка email
    const recipientEmail = process.env.RECIPIENT_EMAIL || '';
    
    const data = await resend.emails.send({
      from: 'ANALYZ Contact <onboarding@resend.dev>',
      to: [recipientEmail],
      replyTo: email,
      subject: `New inquiry from ${name} - ${company}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { 
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; 
                line-height: 1.6; 
                color: #333; 
                margin: 0;
                padding: 0;
                background: #f5f5f5;
              }
              .container { 
                max-width: 600px; 
                margin: 40px auto; 
                background: white;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 4px 20px rgba(0,0,0,0.1);
              }
              .header { 
                background: linear-gradient(135deg, #667eea, #764ba2); 
                color: white; 
                padding: 30px; 
                text-align: center;
              }
              .header h2 { margin: 0; font-size: 24px; }
              .content { 
                padding: 30px; 
              }
              .field { 
                margin-bottom: 20px; 
                padding-bottom: 20px;
                border-bottom: 1px solid #eee;
              }
              .field:last-child { border-bottom: none; }
              .label { 
                font-weight: 600; 
                color: #667eea; 
                font-size: 12px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                margin-bottom: 8px;
              }
              .value { 
                font-size: 15px;
                color: #333;
              }
              .footer {
                background: #f9f9f9;
                padding: 20px 30px;
                text-align: center;
                font-size: 12px;
                color: #666;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h2>🔬 New Contact Form Submission</h2>
                <p style="margin: 5px 0 0 0; opacity: 0.9;">ANALYZ - Analytics & Quantitative Solutions</p>
              </div>
              <div class="content">
                <div class="field">
                  <div class="label">Full Name</div>
                  <div class="value">${name}</div>
                </div>
                <div class="field">
                  <div class="label">Email Address</div>
                  <div class="value"><a href="mailto:${email}" style="color: #667eea; text-decoration: none;">${email}</a></div>
                </div>
                <div class="field">
                  <div class="label">Company</div>
                  <div class="value">${company}</div>
                </div>
                ${phone ? `
                <div class="field">
                  <div class="label">Phone Number</div>
                  <div class="value">${phone}</div>
                </div>
                ` : ''}
                <div class="field">
                  <div class="label">Message</div>
                  <div class="value" style="white-space: pre-wrap;">${message}</div>
                </div>
              </div>
              <div class="footer">
                <p>This email was sent from your contact form at ANALYZ</p>
                <p>Reply directly to this email to respond to ${name}</p>
              </div>
            </div>
          </body>
        </html>
      `
    });

    console.log('Email sent successfully:', data.id);

    return res.status(200).json({ 
      success: true, 
      message: 'Email sent successfully',
      id: data.id 
    });

  } catch (error) {
    console.error('Error sending email:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Failed to send email. Please try again later.' 
    });
  }
}


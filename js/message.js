const TO = 'arifritzky123@gmail.com'

export const TEMPLATES = {
  interview: { subject: 'Interview invitation', body: 'Hi Arif,\n\nWe saw your portfolio and would like to invite you to an interview.\n\nRole: \nDate and time: \nPlace or link: \n\nBest regards,\n' },
  question: { subject: 'Question about your work', body: 'Hi Arif,\n\nI have a question about one of your projects.\n\n\nBest regards,\n' },
  hello: { subject: 'Hello from your portfolio', body: 'Hi Arif,\n\n\nBest regards,\n' },
}

export function mailLink({ subject, body }, useMailApp) {
  const s = encodeURIComponent(subject)
  const b = encodeURIComponent(body)
  return useMailApp
    ? `mailto:${TO}?subject=${s}&body=${b}`
    : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(TO)}&su=${s}&body=${b}`
}

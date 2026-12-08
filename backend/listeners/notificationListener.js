const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(`[NOTIFY] start  — ${new Date().toISOString()} | Sending SMS to ${customerEmail} for parcel ${trackingId} → ${destinationCity}`);
    // Simulate a 2-second async notification (SMS/email gateway call)
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done   — ${new Date().toISOString()} | SMS sent for ${trackingId}`);
  } catch (err) {
    console.error(`[NOTIFY] error  — ${new Date().toISOString()} | ${err.message}`);
  }
});

console.log('[NotificationListener] registered');

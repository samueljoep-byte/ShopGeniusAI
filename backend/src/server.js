
import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/database.js";
import { releaseExpiredReservations } from "./services/inventoryReservationService.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    // Sweep expired Razorpay inventory reservations every minute.
    // The service uses conditional transactional updates, so duplicate
    // workers cannot restore the same stock twice.
    let reservationSweepRunning = false;
    const reservationSweep = async () => {
      if (reservationSweepRunning) return;
      reservationSweepRunning = true;
      try {
        const released = await releaseExpiredReservations();
        if (released > 0) {
          console.log(`Expired inventory reservations released: ${released}`);
        }
      } catch (error) {
        console.error("Inventory reservation sweep failed:", error.message);
      } finally {
        reservationSweepRunning = false;
      }
    };
n    await reservationSweep();
    const reservationSweepTimer = setInterval(reservationSweep, 60_000);
    reservationSweepTimer.unref();

    app.listen(PORT, () => {
      console.log(
        `ShopGenius AI backend running on port ${PORT}`
      );
      console.log(
        `Health API: http://localhost:${PORT}/api/v1/health`
      );
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();

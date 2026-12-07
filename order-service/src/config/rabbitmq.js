const amqplib = require('amqplib');

let channel = null;
let connection = null;

const EXCHANGE_NAME = 'shopstream_events';
const QUEUE_NAME = 'order_notifications';

const connectRabbitMQ = async () => {
  try {
    // Retry logic - RabbitMQ takes time to start
    let retries = 10;
    while (retries > 0) {
      try {
        connection = await amqplib.connect(process.env.RABBITMQ_URL);
        break;
      } catch (err) {
        retries--;
        console.log(`⏳ Waiting for RabbitMQ... (${retries} retries left)`);
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    }

    if (!connection) {
      throw new Error('Failed to connect to RabbitMQ after retries');
    }

    channel = await connection.createChannel();

    // Create a topic exchange for event routing
    await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });

    // Create the notification queue
    await channel.assertQueue(QUEUE_NAME, { durable: true });

    // Bind queue to exchange with routing patterns
    await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, 'order.created');
    await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, 'order.updated');
    await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, 'order.cancelled');

    console.log('📨 Order Service: Connected to RabbitMQ');
    console.log(`   Exchange: ${EXCHANGE_NAME} | Queue: ${QUEUE_NAME}`);

    // Start consuming messages (notification worker)
    startConsumer();

    return channel;
  } catch (err) {
    console.error('❌ RabbitMQ connection error:', err);
  }
};

// Publish an event to RabbitMQ
const publishEvent = async (routingKey, message) => {
  try {
    if (!channel) {
      console.error('❌ RabbitMQ channel not available');
      return false;
    }

    channel.publish(
      EXCHANGE_NAME,
      routingKey,
      Buffer.from(JSON.stringify(message)),
      { persistent: true }
    );

    console.log(`📤 Event published: ${routingKey}`, message);
    return true;
  } catch (err) {
    console.error('❌ Failed to publish event:', err);
    return false;
  }
};

// Consumer - processes messages from the queue
const startConsumer = () => {
  channel.consume(QUEUE_NAME, (msg) => {
    if (msg) {
      const content = JSON.parse(msg.content.toString());
      const routingKey = msg.fields.routingKey;

      console.log(`📥 Received event [${routingKey}]:`, content);

      // Simulate notification processing
      switch (routingKey) {
        case 'order.created':
          console.log(`📧 Sending confirmation email to: ${content.customer_email}`);
          console.log(`   Order #${content.order_id} | Total: $${content.total_amount}`);
          break;
        case 'order.updated':
          console.log(`📧 Sending status update to: ${content.customer_email}`);
          console.log(`   Order #${content.order_id} | New Status: ${content.status}`);
          break;
        case 'order.cancelled':
          console.log(`📧 Sending cancellation notice to: ${content.customer_email}`);
          break;
        default:
          console.log(`⚠️ Unknown event type: ${routingKey}`);
      }

      // Acknowledge the message
      channel.ack(msg);
    }
  });

  console.log('👂 Listening for order events...');
};

module.exports = { connectRabbitMQ, publishEvent };

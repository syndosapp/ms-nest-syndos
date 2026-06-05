export const WHATSAPP_SENDER = Symbol('WHATSAPP_SENDER');

export interface SendWhatsAppMessageInput {
  to: string;
  message: string;
}

export interface WhatsAppSenderPort {
  sendTextMessage(input: SendWhatsAppMessageInput): Promise<void>;
}

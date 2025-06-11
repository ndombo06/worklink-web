export enum EmailType {
    BOOKING_PAID = 'BOOKING_PAID',
    // BOOKING_RESERVED = 'BOOKING_RESERVED',
    AGENCY_BOOKING_RECEIVED = 'AGENCY_BOOKING_RECEIVED',
    BOOKING_PAYMENT_FAILED = 'BOOKING_PAYMENT_FAILED',
    BOOKING_CANCELLED = 'BOOKING_CANCELLED',
    BOOKING_COMPLETED = 'BOOKING_COMPLETED',
    BOOKING_REMINDER = 'BOOKING_REMINDER'
}

export class EmailTypeUtil {
    static getValues(): string[] {
        return Object.keys(EmailType).filter(key => isNaN(Number(key)));
    }

    static getDisplayName(type: EmailType): string {
        switch (type) {
            case EmailType.BOOKING_PAID:
                return 'Booking Payment Confirmation';
            // case EmailType.BOOKING_RESERVED:
            //     return 'Booking Reservation';
            case EmailType.AGENCY_BOOKING_RECEIVED:
                return 'Provider Booking Notification';
            case EmailType.BOOKING_PAYMENT_FAILED:
                return 'Payment Failure Notification';
            case EmailType.BOOKING_CANCELLED:
                return 'Booking Cancellation';
            case EmailType.BOOKING_COMPLETED:
                return 'Booking Completion & Feedback Request';
            case EmailType.BOOKING_REMINDER:
                return 'Booking Reminder';
            default:
                return 'Unknown';
        }
    }
}

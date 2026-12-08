import { DeliveryRepository, DeliveryService, logger, type ServiceResponse } from "../../import"
import { EventsRepository } from "./events.repository"
import type { AddEventDto } from "./events.dto"

export class EventsService {
    static async notifyEvent(eventData: AddEventDto): Promise<ServiceResponse> {
        const { event, devices } = await EventsRepository.acceptEvent(eventData);
        
        await DeliveryService.enqueueEligible(devices.map((device) => device.token));
        logger.info('event_accepted', {
            event_id: eventData.event_id,
            user_id: eventData.recipient_user_id,
            priority: eventData.priority,
            devices: devices.length,
            duplicate: !event,
        });

        if (!event) {
            return { data: null, statusCode: 200 };
        }

        return { data: event, statusCode: 201 };
    }

    static async getEventTrace(eventId: string): Promise<ServiceResponse> {
        const event = await EventsRepository.getEventById(eventId);
        if (!event) {
            return { error: "Event not found", statusCode: 404 };
        }

        const deliveries = await DeliveryRepository.listByEvent(eventId);
        return { data: { event, deliveries }, statusCode: 200 };
    }
}
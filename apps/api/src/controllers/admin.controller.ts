import { Request, Response } from "express";
import { AdminService } from "../services/admin.service";
import { Event } from "../models/models";
import { th } from "zod/v4/locales/index.cjs";

function isErrnoException(error: unknown): error is NodeJS.ErrnoException {
  return (error as NodeJS.ErrnoException).code !== undefined;
}

export class AdminController {
  private adminService: AdminService;

  constructor() {
    this.adminService = new AdminService();
  }

  async getEvents(req: Request, res: Response) {
    const event = await this.adminService.getEvent();
    if(event) {
      res.status(200).send ({
        data: event,
        status: res.statusCode,
      });
    } else {
      res.status(404).send({
        message: "Event not found",
        status: res.statusCode,
        details: res.statusMessage,
      });
    }
  }

  async getEventsById( req: Request, res: Response) {
    const id = Number(req.params.id);
    const event = await this.adminService.getEventsById(id);
    if(event) {
      res.status(201).send({
        message: `Event ${id} was successfully retrivied`,
        data: event,
        details: res.statusCode
      });
    } else {
      res.status(404).send({
        message: `Event ${id} was not be retrivied`,
        status: res.statusCode,
        details: res.statusMessage,
      });
    }
  }

  async createEvent(req: Request, res: Response){
    try {
      const { title, price, description, location, capacity, category, event_date } = req.body;
      const eventDate = new Date(event_date);
      const image = req.file?.path || "";
        const event: Event = {
        title: title,
        price: Number(price),
        capacity: Number(capacity),
        description: description,
        image: String(image),
        category: category,
        location: location,
        event_date: eventDate,
      };

      await this.adminService.createEvent(event);

      res.status(201).send({
        message: "Event created successfully",
        status: res.statusCode,
      });
    } catch (error) {
      if(isErrnoException(error) && error.code === "LIMIT_FILE_SIZE") {
        res.status(400).send({
          message: "File size exceeds 2 mb limit",
        });
      }
      res.status(400).send({
        message: `Failed to create Event`,
        detail: (error as Error).message,
        status: res.statusCode
      });
    }
  }

  async updateEvent(req: Request, res: Response) {
    const id = Number(req.params.id);
    const updateEvent = await this.adminService.updateEvent(id, req.body);
    if(updateEvent) {
      res.status(200).send ({
        message: `Upload event successfully`,
        data: updateEvent,
        status: res.statusCode
      });
    } else {
      res.status(404).send({
        message: "Failed to update event",
        status: res.statusCode,
        details: res.statusCode,
      });
    }
  } 

  async deleteEvent(req: Request, res: Response) {
    const id = Number(req.params.id);
    const deleteEvent = await this.adminService.deleteEvent(id);
    if(deleteEvent) {
      res.status(204).send({
        message: 'Deleted event successfully',
        status: res.statusCode,
        data: deleteEvent,
      });
    } else {
      res.status(4001).send({
        message:"Failed to delete event",
        status: res.statusCode,
        details: res.statusMessage
      })
    }
  }
}
import type { NextFunction, Request, Response } from 'express';
import {
  createInquiryReplySchema,
  createPublicInquirySchema,
  createQuotationSchema,
  respondToQuotationSchema,
  submitPublicContactSchema,
  updateInquiryStatusSchema,
  type ApiSuccessResponse,
  type CreatedQuotationWithLinkDto,
  type InquiryDto,
  type InquiryReplyDto,
  type PublicContactReceiptDto,
  type PublicInquiryReceiptDto,
  type PublicQuotationViewDto,
  type RequestStatus,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as inquiriesService from './inquiries.service';

function requireParam(req: Request, key: string): string {
  const val = req.params[key];
  if (typeof val !== 'string' || val.trim().length === 0) {
    throw new AppError(`Missing required parameter: ${key}`, 400, 'INVALID_PARAM');
  }
  return val.trim();
}

function getActor(req: Request) {
  if (!req.authUser) {
    throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
  }
  return {
    agencyId: req.authUser.agency.id,
    userId: req.authUser.id,
  };
}

export async function submitPublicContactHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = submitPublicContactSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? 'Please check the required contact fields.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors
      );
    }

    const sourceIp =
      typeof req.ip === 'string' && req.ip.length > 0 ? req.ip.slice(0, 64) : null;
    const receipt = await inquiriesService.submitPublicContact(parsed.data, sourceIp);

    // Zero-leakage minimal JSON response ONLY
    const payload: ApiSuccessResponse<PublicContactReceiptDto> = {
      success: true,
      data: receipt,
    };
    res.status(200).json(payload);
  } catch (err) {
    next(err);
  }
}

export async function listInquiryRepliesHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { agencyId } = getActor(req);
    const inquiryId = requireParam(req, 'id');
    const replies = await inquiriesService.listInquiryReplies(agencyId, inquiryId);
    const payload: ApiSuccessResponse<InquiryReplyDto[]> = {
      success: true,
      data: replies,
    };
    res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function sendInquiryReplyHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { agencyId, userId } = getActor(req);
    const inquiryId = requireParam(req, 'id');
    const parsed = createInquiryReplySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? 'Please check your reply subject and message.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors
      );
    }

    const sourceIp =
      typeof req.ip === 'string' && req.ip.length > 0 ? req.ip.slice(0, 64) : null;

    const result = await inquiriesService.sendInquiryReply({
      agencyId,
      inquiryId,
      actorUserId: userId,
      actorName: req.authUser!.fullName,
      ipAddress: sourceIp,
      input: parsed.data,
    });

    const payload: ApiSuccessResponse<{ reply: InquiryReplyDto; updatedStatus: RequestStatus }> = {
      success: true,
      data: result,
    };
    res.status(201).json(payload);
  } catch (err) {
    next(err);
  }
}

export async function submitPublicInquiryHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = createPublicInquirySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Please check the required inquiry fields.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors
      );
    }

    const sourceIp =
      typeof req.ip === 'string' && req.ip.length > 0 ? req.ip.slice(0, 64) : null;
    const receipt = await inquiriesService.submitPublicInquiry(parsed.data, sourceIp);

    const payload: ApiSuccessResponse<PublicInquiryReceiptDto> = {
      success: true,
      data: receipt,
    };
    res.status(201).json(payload);
  } catch (err) {
    next(err);
  }
}

export async function listTeamResourcesHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { agencyId } = getActor(req);
    const resources = await inquiriesService.listTeamResources(agencyId);
    res.json({ success: true, data: resources });
  } catch (err) {
    next(err);
  }
}

export async function listAdminInquiriesHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { agencyId } = getActor(req);
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const type = typeof req.query.type === 'string' ? req.query.type : undefined;

    const inquiries = await inquiriesService.listAdminInquiries(agencyId, { status, type });
    const payload: ApiSuccessResponse<InquiryDto[]> = {
      success: true,
      data: inquiries,
    };
    res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function getAdminInquiryHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { agencyId } = getActor(req);
    const id = requireParam(req, 'id');
    const inquiry = await inquiriesService.getAdminInquiry(agencyId, id);
    const payload: ApiSuccessResponse<InquiryDto> = {
      success: true,
      data: inquiry,
    };
    res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function updateAdminInquiryStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { agencyId } = getActor(req);
    const id = requireParam(req, 'id');
    const parsed = updateInquiryStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Invalid status update.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors
      );
    }

    const updated = await inquiriesService.updateAdminInquiryStatus(
      agencyId,
      id,
      parsed.data.status,
      parsed.data.staffNotes
    );
    const payload: ApiSuccessResponse<InquiryDto> = {
      success: true,
      data: updated,
    };
    res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function createQuotationHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { agencyId, userId } = getActor(req);
    const inquiryId = requireParam(req, 'id');
    const parsed = createQuotationSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Please check the quotation fields.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors
      );
    }

    const created = await inquiriesService.createQuotationForInquiry({
      agencyId,
      actorUserId: userId,
      inquiryId,
      input: parsed.data,
    });
    const payload: ApiSuccessResponse<CreatedQuotationWithLinkDto> = {
      success: true,
      data: created,
    };
    res.status(201).json(payload);
  } catch (err) {
    next(err);
  }
}

export async function getPublicQuotationHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = requireParam(req, 'token');
    const quotation = await inquiriesService.getPublicQuotationByToken(token);
    const payload: ApiSuccessResponse<PublicQuotationViewDto> = {
      success: true,
      data: quotation,
    };
    res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function respondPublicQuotationHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = requireParam(req, 'token');
    const parsed = respondToQuotationSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Invalid quotation response.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors
      );
    }

    const result = await inquiriesService.respondToPublicQuotation(token, parsed.data);
    const payload: ApiSuccessResponse<{ status: string; message: string }> = {
      success: true,
      data: result,
    };
    res.json(payload);
  } catch (err) {
    next(err);
  }
}

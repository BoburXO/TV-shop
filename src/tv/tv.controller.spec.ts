import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateTvDto } from './dto/create-tv.dto';
import { QueryTvDto } from './dto/query-tv.dto';
import { UpdateTvDto } from './dto/update-tv.dto';
import { TvPanelType, TvResolution } from './enums/tv.enums';
import { TvController } from './tv.controller';
import { TvService } from './tv.service';

const VALID_ID = '65f1a2b3c4d5e6f7a8b9c0d1';

const createDto: CreateTvDto = {
  name: 'LG OLED C3',
  brand: 'LG',
  model: 'OLED55C3',
  screenSize: 55,
  resolution: TvResolution.UHD_4K,
  panelType: TvPanelType.OLED,
  price: 7200000,
};

const tvDoc = { id: VALID_ID, ...createDto };

describe('TvController', () => {
  let controller: TvController;
  let serviceMock: {
    create: jest.Mock;
    findAll: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
  };

  beforeEach(async () => {
    serviceMock = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TvController],
      providers: [{ provide: TvService, useValue: serviceMock }],
    }).compile();

    controller = module.get<TvController>(TvController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('delegates the DTO to the service and returns the created TV', async () => {
      serviceMock.create.mockResolvedValue(tvDoc);

      const result = await controller.create(createDto);

      expect(serviceMock.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(tvDoc);
    });

    it('propagates service errors', async () => {
      serviceMock.create.mockRejectedValue(new Error('insert failed'));

      await expect(controller.create(createDto)).rejects.toThrow('insert failed');
    });
  });

  describe('findAll', () => {
    it('passes the query object to the service and returns its paginated result', async () => {
      const query = { page: 2, limit: 5, brand: 'LG' } as QueryTvDto;
      const paged = {
        data: [tvDoc],
        meta: { total: 6, page: 2, limit: 5, totalPages: 2 },
      };
      serviceMock.findAll.mockResolvedValue(paged);

      const result = await controller.findAll(query);

      expect(serviceMock.findAll).toHaveBeenCalledWith(query);
      expect(result).toBe(paged);
    });

    it('works with an empty query (service applies defaults)', async () => {
      const query = {} as QueryTvDto;
      serviceMock.findAll.mockResolvedValue({ data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } });

      await controller.findAll(query);

      expect(serviceMock.findAll).toHaveBeenCalledWith({});
    });

    it('propagates service errors', async () => {
      serviceMock.findAll.mockRejectedValue(new Error('query failed'));

      await expect(controller.findAll({} as QueryTvDto)).rejects.toThrow('query failed');
    });
  });

  describe('findOne', () => {
    it('delegates the id to the service and returns the TV', async () => {
      serviceMock.findOne.mockResolvedValue(tvDoc);

      const result = await controller.findOne(VALID_ID);

      expect(serviceMock.findOne).toHaveBeenCalledWith(VALID_ID);
      expect(result).toEqual(tvDoc);
    });

    it('propagates NotFoundException from the service', async () => {
      serviceMock.findOne.mockRejectedValue(new NotFoundException(`TV not found: ${VALID_ID}`));

      await expect(controller.findOne(VALID_ID)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('delegates id and DTO to the service and returns the updated TV', async () => {
      const dto: UpdateTvDto = { price: 6900000 };
      const updated = { ...tvDoc, price: 6900000 };
      serviceMock.update.mockResolvedValue(updated);

      const result = await controller.update(VALID_ID, dto);

      expect(serviceMock.update).toHaveBeenCalledWith(VALID_ID, dto);
      expect(result).toEqual(updated);
    });

    it('propagates NotFoundException from the service', async () => {
      serviceMock.update.mockRejectedValue(new NotFoundException(`TV not found: ${VALID_ID}`));

      await expect(controller.update(VALID_ID, { price: 1 })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('delegates the id to the service and returns the deleted TV', async () => {
      serviceMock.remove.mockResolvedValue(tvDoc);

      const result = await controller.remove(VALID_ID);

      expect(serviceMock.remove).toHaveBeenCalledWith(VALID_ID);
      expect(result).toEqual(tvDoc);
    });

    it('propagates NotFoundException from the service', async () => {
      serviceMock.remove.mockRejectedValue(new NotFoundException(`TV not found: ${VALID_ID}`));

      await expect(controller.remove(VALID_ID)).rejects.toThrow(NotFoundException);
    });
  });
});

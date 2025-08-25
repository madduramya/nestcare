// src/common/decorators/match.decorator.ts
import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';

export function Match(property: string, options?: ValidationOptions) {
  return (object: any, propertyName: string) => {
    registerDecorator({
      name: 'Match',
      target: object.constructor,
      propertyName,
      constraints: [property],
      options,
      validator: {
        validate(value: any, args: ValidationArguments) {
          const [related] = args.constraints;
          return value === (args.object as any)[related];
        },
        defaultMessage(args: ValidationArguments) {
          const [related] = args.constraints;
          return `${args.property} must match ${related}`;
        },
      },
    });
  };
}

import { PROPERTY_IDS, PROPERTIES } from '../data/properties'
import type { PropertyId } from '../data/properties'
import type { PropertyOwnership } from './types'

export function ownsCompleteGroup(
  ownership: Record<PropertyId, PropertyOwnership>,
  propertyId: PropertyId,
  playerId: string,
): boolean {
  const groupId = PROPERTIES[propertyId].group
  return PROPERTY_IDS.filter(
    (candidateId) => PROPERTIES[candidateId].group === groupId,
  ).every((candidateId) => ownership[candidateId].ownerId === playerId)
}

export function calculateRent(
  ownership: Record<PropertyId, PropertyOwnership>,
  propertyId: PropertyId,
): number {
  const property = PROPERTIES[propertyId]
  const propertyOwnership = ownership[propertyId]
  const groupComplete =
    propertyOwnership.ownerId !== null &&
    PROPERTY_IDS.filter(
      (candidateId) => PROPERTIES[candidateId].group === property.group,
    ).every(
      (candidateId) =>
        ownership[candidateId].ownerId === propertyOwnership.ownerId,
    )

  return (
    property.baseRent *
    2 ** propertyOwnership.buildingLevels *
    (groupComplete ? 2 : 1)
  )
}

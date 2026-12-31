import { Quaternion } from "../Basic Types/Quaternion";
import { Vector3 } from "../Basic Types/Vector3";
import { Controller } from "../Controller";
import { Events } from "../Events";
import { Paint } from "../Paint";
import { Player } from "../Player";
import { Raycast } from "../Raycast";
import { registerStart } from "../RegisterStart";
import { Entity } from "./Entity";
import { entityData } from "./Entity_Data";
import { entityRayClick_Data, RayPropertiesPerHand } from "./EntityRayClick_Data";



// Need to bring back color on these when pointed at a paintable entity
// If hitting paintable, and the color is not already set, update the color, if not a paintable entity, use default color


registerStart(start);
function start() {
  Events.onPhysicsUpdate(onUpdate);

  connectControllerEvents('leftTrigger', entityRayClick_Data.leftRayProperties);
  connectControllerEvents('rightTrigger', entityRayClick_Data.rightRayProperties);
}

function connectControllerEvents(buttonConnected: ControllerButtonPressed, rayProperties: RayPropertiesPerHand) {
  Controller.subscribe(buttonConnected, 'Pressed', (deltaTime) => { callRayHitCallback(rayProperties, 'Clicked', deltaTime, buttonConnected === 'rightTrigger'); });
  Controller.subscribe(buttonConnected, 'Update', (deltaTime) => { callRayHitCallback(rayProperties, 'Held', deltaTime, buttonConnected === 'rightTrigger'); });
  Controller.subscribe(buttonConnected, 'Released', (deltaTime) => { callRayHitCallback(rayProperties, 'Released', deltaTime, buttonConnected === 'rightTrigger'); });
}

function onUpdate(deltaTime: number) {
  if (entityData.rayClickMap.size > 0) {
    rayClick();
  }
}


function rayClick() {
  if (entityRayClick_Data.leftPointer && entityRayClick_Data.rightPointer) {
    perHandRayClick(entityRayClick_Data.leftRayProperties, entityRayClick_Data.leftPointer, Player.leftHand.position.get(), Player.leftHand.forward.get(), Player.leftHand.rotation.get());
    perHandRayClick(entityRayClick_Data.rightRayProperties, entityRayClick_Data.rightPointer, Player.rightHand.position.get(), Player.rightHand.forward.get(), Player.rightHand.rotation.get());
  }
}

function perHandRayClick(rayProperties: RayPropertiesPerHand, pointer: Entity, pos: Vector3 | undefined, forward: Vector3 | undefined, rotation: Quaternion | undefined) {
  if (pos && forward && rotation) {
    rayProperties.currentEntity = undefined;

    const lastUV = rayProperties.lastUV;
    rayProperties.lastUV = undefined;

    const rayHit = Raycast.directional(pos, forward, 5, { getEntity: true, getUVsFromMeshEntity: rayProperties.lastHitUVEntity });

    if (rayHit) {
      rayProperties.rayHit = rayHit;
    }

    if (rayHit?.entity) {
      rayProperties.currentEntity = rayHit.entity;

      const hitUVEntity = entityData.uvEntities.includes(rayHit.entity.nodeID ?? -1);
      const hitPaintableEntity = entityData.paintableEntities.includes(rayHit.entity.nodeID ?? -1);
      const hitClickableEntity = entityData.rayClickMap.has(rayHit.entity.nodeID ?? -1);

      if (hitPaintableEntity || hitClickableEntity) {
        const placementPos = pos.add(forward.multiply(rayHit.distance / 2));

        pointer.pos = placementPos;
        pointer.scale = new Vector3(0.001, 0.005, rayHit.distance);
        pointer.rot = rotation;

        if (!rayProperties.isVisible) {
          rayProperties.isVisible = true;
          pointer.visible.set(true);
        }

        const texture = rayHit.entity.mesh.texture.get();

        if (texture && rayProperties.isIndexPressed) {
          if (hitPaintableEntity && rayProperties.lastHitUVEntity === rayHit.entity) {
            if (rayHit.uv) {
              if (lastUV) {
                Paint.uvPath(texture, lastUV, rayHit.uv);
              }

              rayProperties.lastUV = rayHit.uv;
            }
          }
        }
      }

      rayProperties.lastHitUVEntity = hitUVEntity ? rayHit.entity : undefined;
    }
    else {
      if (rayProperties.isVisible) {
        rayProperties.isVisible = false;
        pointer.visible.set(false);
      }
    }
  }
}

function callRayHitCallback(rayProperties: RayPropertiesPerHand, type: 'Clicked' | 'Held' | 'Released', deltaTime: number, isRightHand: boolean) {
  if (rayProperties.rayHit) {
    rayProperties.rayHit.hand = isRightHand ? 'Right' : 'Left';
  }
  
  if (type === 'Clicked') {
    rayProperties.isIndexPressed = true;
    rayProperties.currentClickedEntity = rayProperties.currentEntity;
  }

  const clicked = rayProperties.currentClickedEntity;
  const payload = entityData.rayClickMap.get(clicked?.nodeID ?? -1);
  
  if (clicked && payload && rayProperties.rayHit) {
    if (type === 'Clicked') {
      payload.clickFunction?.(rayProperties.rayHit);
    }
    else if (type === 'Held') {
      payload.heldFunction?.(rayProperties.rayHit, deltaTime, clicked === rayProperties.currentEntity);
    }
    else if (type === 'Released') {
      payload.releaseFunction?.(rayProperties.rayHit);
    }
  }

  if (type === 'Released') {
    rayProperties.isIndexPressed = false;
    rayProperties.currentClickedEntity = undefined;
    rayProperties.lastUV = undefined;
  }
}
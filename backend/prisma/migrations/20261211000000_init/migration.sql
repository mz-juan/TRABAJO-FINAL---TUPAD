-- CreateTable
CREATE TABLE `usuarios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(150) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `rol` ENUM('ADMIN', 'MEDICO', 'PACIENTE') NOT NULL DEFAULT 'PACIENTE',
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `usuarios_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `coberturas` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(100) NOT NULL,

    UNIQUE INDEX `coberturas_nombre_key`(`nombre`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pacientes` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `usuario_id` INTEGER NOT NULL,
    `nombre` VARCHAR(100) NOT NULL,
    `apellido` VARCHAR(100) NOT NULL,
    `dni` VARCHAR(20) NOT NULL,
    `telefono` VARCHAR(30) NULL,
    `cobertura_id` INTEGER NULL,
    `nro_afiliado` VARCHAR(50) NULL,

    UNIQUE INDEX `pacientes_usuario_id_key`(`usuario_id`),
    UNIQUE INDEX `pacientes_dni_key`(`dni`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `especialidades` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(100) NOT NULL,
    `descripcion` TEXT NULL,

    UNIQUE INDEX `especialidades_nombre_key`(`nombre`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `medicos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `usuario_id` INTEGER NOT NULL,
    `nombre` VARCHAR(100) NOT NULL,
    `apellido` VARCHAR(100) NOT NULL,
    `matricula` VARCHAR(50) NOT NULL,
    `especialidad_id` INTEGER NOT NULL,

    UNIQUE INDEX `medicos_usuario_id_key`(`usuario_id`),
    UNIQUE INDEX `medicos_matricula_key`(`matricula`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `consultorios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `codigo` VARCHAR(30) NOT NULL,
    `nombre` VARCHAR(100) NOT NULL,
    `ubicacion` VARCHAR(150) NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `consultorios_codigo_key`(`codigo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `medicos_consultorios` (
    `medico_id` INTEGER NOT NULL,
    `consultorio_id` INTEGER NOT NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `asignado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`medico_id`, `consultorio_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `medicos_coberturas` (
    `medico_id` INTEGER NOT NULL,
    `cobertura_id` INTEGER NOT NULL,
    `arancel_copago` DECIMAL(10, 2) NULL DEFAULT 0.00,

    PRIMARY KEY (`medico_id`, `cobertura_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `horarios_atencion` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `medico_id` INTEGER NOT NULL,
    `consultorio_id` INTEGER NOT NULL,
    `dia_semana` INTEGER NOT NULL,
    `hora_desde_minutos` INTEGER NOT NULL,
    `hora_hasta_minutos` INTEGER NOT NULL,
    `duracion_turno_minutos` INTEGER NOT NULL DEFAULT 30,

    UNIQUE INDEX `horarios_atencion_medico_id_consultorio_id_dia_semana_key`(`medico_id`, `consultorio_id`, `dia_semana`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bloqueos_agenda` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `medico_id` INTEGER NOT NULL,
    `fecha_desde` DATETIME(3) NOT NULL,
    `fecha_hasta` DATETIME(3) NOT NULL,
    `motivo` VARCHAR(255) NULL,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `turnos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `paciente_id` INTEGER NOT NULL,
    `medico_id` INTEGER NOT NULL,
    `consultorio_id` INTEGER NOT NULL,
    `cobertura_id` INTEGER NULL,
    `fecha` DATE NOT NULL,
    `hora_inicio_minutos` INTEGER NOT NULL,
    `hora_fin_minutos` INTEGER NOT NULL,
    `estado` ENUM('CONFIRMADO', 'CANCELADO', 'REPROGRAMADO', 'AUSENTE', 'ATENDIDO') NOT NULL DEFAULT 'CONFIRMADO',
    `motivo_consulta` VARCHAR(255) NULL,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `turno_anterior_id` INTEGER NULL,

    UNIQUE INDEX `turnos_turno_anterior_id_key`(`turno_anterior_id`),
    INDEX `turnos_medico_id_fecha_hora_inicio_minutos_idx`(`medico_id`, `fecha`, `hora_inicio_minutos`),
    INDEX `turnos_consultorio_id_fecha_hora_inicio_minutos_idx`(`consultorio_id`, `fecha`, `hora_inicio_minutos`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `auditoria_operaciones` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `actor_usuario_id` INTEGER NULL,
    `entidad` VARCHAR(60) NOT NULL,
    `entidad_id` VARCHAR(60) NOT NULL,
    `accion` ENUM('ALTA', 'MODIFICACION', 'BAJA_LOGICA', 'ASIGNACION', 'DESASIGNACION') NOT NULL,
    `valores_anteriores` JSON NULL,
    `valores_nuevos` JSON NULL,
    `origen` VARCHAR(30) NULL,
    `motivo` VARCHAR(255) NULL,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `auditoria_operaciones_entidad_entidad_id_creado_en_idx`(`entidad`, `entidad_id`, `creado_en`),
    INDEX `auditoria_operaciones_actor_usuario_id_creado_en_idx`(`actor_usuario_id`, `creado_en`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `historial_turnos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `turno_id` INTEGER NOT NULL,
    `actor_usuario_id` INTEGER NULL,
    `accion` ENUM('ALTA', 'CANCELACION', 'REPROGRAMACION', 'CAMBIO_ESTADO', 'MODIFICACION') NOT NULL,
    `estado_anterior` ENUM('CONFIRMADO', 'CANCELADO', 'REPROGRAMADO', 'AUSENTE', 'ATENDIDO') NULL,
    `estado_nuevo` ENUM('CONFIRMADO', 'CANCELADO', 'REPROGRAMADO', 'AUSENTE', 'ATENDIDO') NULL,
    `valores_anteriores` JSON NULL,
    `valores_nuevos` JSON NULL,
    `origen` VARCHAR(30) NULL,
    `motivo` VARCHAR(255) NULL,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `historial_turnos_turno_id_creado_en_idx`(`turno_id`, `creado_en`),
    INDEX `historial_turnos_actor_usuario_id_creado_en_idx`(`actor_usuario_id`, `creado_en`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `pacientes` ADD CONSTRAINT `pacientes_usuario_id_fkey` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pacientes` ADD CONSTRAINT `pacientes_cobertura_id_fkey` FOREIGN KEY (`cobertura_id`) REFERENCES `coberturas`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `medicos` ADD CONSTRAINT `medicos_usuario_id_fkey` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `medicos` ADD CONSTRAINT `medicos_especialidad_id_fkey` FOREIGN KEY (`especialidad_id`) REFERENCES `especialidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `medicos_consultorios` ADD CONSTRAINT `medicos_consultorios_medico_id_fkey` FOREIGN KEY (`medico_id`) REFERENCES `medicos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `medicos_consultorios` ADD CONSTRAINT `medicos_consultorios_consultorio_id_fkey` FOREIGN KEY (`consultorio_id`) REFERENCES `consultorios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `medicos_coberturas` ADD CONSTRAINT `medicos_coberturas_medico_id_fkey` FOREIGN KEY (`medico_id`) REFERENCES `medicos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `medicos_coberturas` ADD CONSTRAINT `medicos_coberturas_cobertura_id_fkey` FOREIGN KEY (`cobertura_id`) REFERENCES `coberturas`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `horarios_atencion` ADD CONSTRAINT `horarios_atencion_medico_id_fkey` FOREIGN KEY (`medico_id`) REFERENCES `medicos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `horarios_atencion` ADD CONSTRAINT `horarios_atencion_consultorio_id_fkey` FOREIGN KEY (`consultorio_id`) REFERENCES `consultorios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bloqueos_agenda` ADD CONSTRAINT `bloqueos_agenda_medico_id_fkey` FOREIGN KEY (`medico_id`) REFERENCES `medicos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `turnos` ADD CONSTRAINT `turnos_paciente_id_fkey` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `turnos` ADD CONSTRAINT `turnos_medico_id_fkey` FOREIGN KEY (`medico_id`) REFERENCES `medicos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `turnos` ADD CONSTRAINT `turnos_consultorio_id_fkey` FOREIGN KEY (`consultorio_id`) REFERENCES `consultorios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `turnos` ADD CONSTRAINT `turnos_cobertura_id_fkey` FOREIGN KEY (`cobertura_id`) REFERENCES `coberturas`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `turnos` ADD CONSTRAINT `turnos_turno_anterior_id_fkey` FOREIGN KEY (`turno_anterior_id`) REFERENCES `turnos`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `auditoria_operaciones` ADD CONSTRAINT `auditoria_operaciones_actor_usuario_id_fkey` FOREIGN KEY (`actor_usuario_id`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `historial_turnos` ADD CONSTRAINT `historial_turnos_turno_id_fkey` FOREIGN KEY (`turno_id`) REFERENCES `turnos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `historial_turnos` ADD CONSTRAINT `historial_turnos_actor_usuario_id_fkey` FOREIGN KEY (`actor_usuario_id`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

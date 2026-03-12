# Ejercicio Práctico - Consultas parametrizadas

Desarrollé un backend básico con Node.js y PostgreSQL para administrar clientes.

El proyecto permite listar, crear, modificar y eliminar clientes usando consultas SQL parametrizadas, además de realizar validaciones básicas sobre los datos ingresados.

## Tecnologías utilizadas

- Node.js
- PostgreSQL
- pg
- dotenv
- Thunder Client
- pgAdmin 4



## Paso 1: conexión inicial del proyecto

Preparé la estructura base del proyecto y la conexión con PostgreSQL para comenzar a trabajar con la tabla de clientes.

![Paso 1](img/01.paso-1.png)



## Paso 2: probar validaciones

Probé las validaciones iniciales del sistema para comprobar que el backend respondiera correctamente frente a distintos casos.

![Paso 2](img/02.paso-2.png)



## Paso 3: desarrollo de la lógica base

Avancé con la lógica principal del backend, preparando el funcionamiento de las rutas y la interacción con la base de datos.

![Paso 3.1](img/03.1-paso-3.png)

![Paso 3.2](img/03.2-paso-3.png)

![Paso 3.3](img/03.3-paso-3.png)



## Paso 4: creación de clientes con POST

Implementé la ruta `POST /clientes` para registrar nuevos clientes y validar distintos escenarios.



### Actualización del código para POST

![POST cliente](img/04.1.post-cliente.png)



### Creación correcta de un cliente

![Crear cliente](img/04.2.crear-cliente.png)



### Validación de campos faltantes

![Sin campos](img/04.3.sin-campos.png)



### Validación de RUT duplicado

![RUT duplicado](img/04.4.rut-duplicado.png)



### Validación de edad inválida

![Edad inválida](img/04.5.edad-invalidad.png)



### Verificación en pgAdmin

![Verificar pgAdmin](img/04.6.verificar-pgadmin.png)



## Paso 5: actualización de clientes con PUT

En este paso agregué la ruta `PUT /clientes/:rut` para modificar el nombre de un cliente existente.



### Actualización del processor

![Actualización processor](img/05.1.actualizar-processor.png)



### Cliente actualizado correctamente

![Cliente actualizado](img/05.2.cliente-actualizado.png)



### Validación al no enviar nombre

![Sin nombre](img/05.3.sin-nombre.png)



### Comprobación en pgAdmin

![Comprobar pgAdmin](img/05.4.comprobar-pgadmin.png)



## Paso 6: eliminación de clientes con DELETE

En este paso implementé la ruta `DELETE /clientes/:rut` para eliminar clientes por su RUT.



### Actualización del código para DELETE

![Delete actualización](img/06.1.delete-actualizacion.png)



### Eliminación desde Thunder Client

![Delete Thunder](img/06.2.delete-thunder.png)



### Validación de RUT no existente

![RUT no existe](img/06.3.rut-noexiste.png)



### Verificación de eliminación

![Verificar eliminado](img/06.4.verificar-eliminado.png)



### Verificación final en pgAdmin

![Verificar pgAdmin](img/06.5.verificar-pgadmin.png)



## Archivos del proyecto

Este proyecto está compuesto por los siguientes archivos principales:

- `index.js`: archivo principal que levanta el servidor.
- `processor.js`: contiene la lógica de las rutas, validaciones y consultas a la base de datos.
- `.env`: guarda las variables de entorno para la conexión con PostgreSQL.
- `package.json`: contiene la configuración del proyecto y sus dependencias.
- `img/`: carpeta donde se guardan las capturas de pantalla usadas en este README.



## Autor

Patricio Valenzuela



## Repositorio GitHub

https://github.com/PATRICIORVH/modulo-07-02 
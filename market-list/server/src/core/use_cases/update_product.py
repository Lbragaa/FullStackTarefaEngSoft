from typing import Optional

from src.core.entities.product import Product
from src.core.exceptions import ProductAlreadyExists, ProductNotFound
from src.core.interfaces.product_repository import ProductRepository
from src.core.interfaces.usecase_interface import UseCase


class UpdateProductUseCase(UseCase):
    """Use case responsible for updating an existing product."""

    def __init__(self, repository: ProductRepository):
        self._repository = repository

    def execute(
        self,
        *,
        product_id: int,
        nome: Optional[str] = None,
        quantidade: Optional[int] = None,
        valor: Optional[float] = None,
    ) -> Product:
        # Ensure product exists
        existing = self._repository.get_by_id(product_id)
        if not existing:
            raise ProductNotFound(
                f"Produto com id '{product_id}' não encontrado."
            )

        # Enforce uniqueness if changing name
        if nome is not None and nome != existing.nome:
            other = self._repository.get_by_name(nome)
            if other is not None and other.id != product_id:
                raise ProductAlreadyExists(
                    f"Produto '{nome}' já existe."
                )

        # Delegate to repository implementation
        return self._repository.update_by_id(
            product_id, nome=nome, quantidade=quantidade, valor=valor
        )


package com.minierp.domain.menu;

public record MenuRow(String menuId, String parentId, String menuName, String path, Integer sortOrder) {
}

package com.minierp.domain.menu;

import java.util.List;

public record MenuNode(String menuId, String menuName, String path, List<MenuNode> children) {
}

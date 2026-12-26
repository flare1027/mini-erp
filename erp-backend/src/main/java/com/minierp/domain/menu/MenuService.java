package com.minierp.domain.menu;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class MenuService {

    private final MenuMapper menuMapper;

    public MenuService(MenuMapper menuMapper) {
        this.menuMapper = menuMapper;
    }

    /** 2단 메뉴 트리. 하위 메뉴가 하나도 없는 상위 메뉴는 뺀다. */
    public List<MenuNode> getMyMenus(String userId) {
        return toTree(menuMapper.findMenusByUserId(userId));
    }

    static List<MenuNode> toTree(List<MenuRow> rows) {
        Map<String, List<MenuNode>> childrenByParent = new LinkedHashMap<>();
        for (MenuRow r : rows) {
            if (r.parentId() != null) {
                childrenByParent.computeIfAbsent(r.parentId(), k -> new ArrayList<>())
                        .add(new MenuNode(r.menuId(), r.menuName(), r.path(), List.of()));
            }
        }
        List<MenuNode> tree = new ArrayList<>();
        for (MenuRow r : rows) {
            if (r.parentId() == null) {
                List<MenuNode> children = childrenByParent.getOrDefault(r.menuId(), List.of());
                if (!children.isEmpty()) {
                    tree.add(new MenuNode(r.menuId(), r.menuName(), r.path(), children));
                }
            }
        }
        return tree;
    }
}
